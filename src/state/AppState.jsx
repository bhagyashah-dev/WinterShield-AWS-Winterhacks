import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { fetchBootstrap } from '@/services/api';
import { DEFAULT_REGION_ID, getRegion } from '@/data/regions';
import { VERIFY_THRESHOLD } from '@/data/reports';
import { buildBounds } from '@/lib/location';

const AppStateContext = createContext(null);

const URGENCY_SEVERITY = { critical: 'critical', high: 'warning', moderate: 'advisory' };
const INTENSITY_SEVERITY = { dense: 'critical', thick: 'warning', moderate: 'advisory', light: 'normal' };

const initial = {
  loading: true,
  region: DEFAULT_REGION_ID,
  location: null,
  locationStatus: 'requesting',
  hazards: [],
  alerts: [],
  reports: [],
  requests: [],
  ngos: [],
  volunteers: {},
  toasts: [],
  settings: {
    defaultRegion: DEFAULT_REGION_ID,
    radius: '25',
    channels: { push: true, sms: false, email: true },
    categories: { fog: true, air: true, agri: true, emergency: true },
    minSeverity: 'warning',
    language: 'en',
    units: 'metric',
  },
};

function reducer(state, action) {
  switch (action.type) {
    case 'loaded':
      return { ...state, ...action.data, loading: false };
    case 'region':
      return { ...state, region: action.region };
    case 'location':
      return { ...state, location: action.location, locationStatus: action.locationStatus };
    case 'alertRead':
      return { ...state, alerts: state.alerts.map((a) => (a.id === action.id ? { ...a, read: true } : a)) };
    case 'alertsAllRead':
      return { ...state, alerts: state.alerts.map((a) => ({ ...a, read: true })) };
    case 'reportAdd':
      return { ...state, reports: [action.report, ...state.reports] };
    case 'reportConfirm':
      return {
        ...state,
        reports: state.reports.map((r) => {
          if (r.id !== action.id) return r;
          if (r.confirmedBy?.includes(action.userId)) return r;
          const confirmations = r.confirmations + 1;
          return {
            ...r,
            confirmations,
            confirmedBy: [...(r.confirmedBy ?? []), action.userId],
            verification: confirmations >= VERIFY_THRESHOLD ? 'verified' : r.verification,
          };
        }),
      };
    case 'reportVerify':
      return {
        ...state,
        reports: state.reports.map((r) =>
          r.id === action.id ? { ...r, confirmations: Math.max(r.confirmations, VERIFY_THRESHOLD), verification: 'verified', verifiedBy: action.by } : r,
        ),
      };
    case 'requestAdd':
      return { ...state, requests: [action.request, ...state.requests] };
    case 'requestStatus': {
      const req = state.requests.find((r) => r.id === action.id);
      const volunteers = { ...state.volunteers };
      if (req && action.status === 'accepted') volunteers[req.region] = Math.max(0, (volunteers[req.region] ?? 0) - 1);
      if (req && action.status === 'resolved') volunteers[req.region] = (volunteers[req.region] ?? 0) + 1;
      return {
        ...state,
        volunteers,
        requests: state.requests.map((r) =>
          r.id === action.id
            ? { ...r, status: action.status, assignee: action.assignee ?? r.assignee, history: [...r.history, { status: action.status, at: new Date().toISOString() }] }
            : r,
        ),
      };
    }
    case 'settings':
      return { ...state, settings: action.settings };
    case 'toast':
      return { ...state, toasts: [...state.toasts, action.toast] };
    case 'toastDone':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.id) };
    default:
      return state;
  }
}

export function AppStateProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initial);

  const toast = useCallback((title, description, tone = 'success') => {
    const id = Math.random().toString(36).slice(2);
    dispatch({ type: 'toast', toast: { id, title, description, tone } });
    setTimeout(() => dispatch({ type: 'toastDone', id }), 3800);
  }, []);

  useEffect(() => {
    const fallbackLocation = (status) => {
      const [latitude, longitude] = getRegion(DEFAULT_REGION_ID).center;
      dispatch({
        type: 'location',
        location: { latitude, longitude, bounds: buildBounds(latitude, longitude), source: 'fallback' },
        locationStatus: status,
      });
    };

    if (!navigator.geolocation) {
      fallbackLocation('unsupported');
    } else {
      navigator.geolocation.getCurrentPosition(
        ({ coords }) => {
          dispatch({
            type: 'location',
            location: {
              latitude: coords.latitude,
              longitude: coords.longitude,
              bounds: buildBounds(coords.latitude, coords.longitude),
              source: 'browser',
            },
            locationStatus: 'ready',
          });
        },
        () => fallbackLocation('denied'),
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 },
      );
    }

    fetchBootstrap()
      .then((data) => dispatch({ type: 'loaded', data }))
      .catch((err) => {
        dispatch({ type: 'loaded', data: {} });
        toast('Could not load data', `${err.message}. Check that the API is deployed and VITE_API_URL is correct.`, 'error');
      });
  }, [toast]);

  /** Everything that can appear on the map, in one shape. */
  const mapItems = useMemo(() => {
    const reports = state.reports
      .filter((r) => r.lat)
      .map((r) => ({
        id: r.id,
        kind: 'report',
        category: r.category,
        severity: r.intensity ? INTENSITY_SEVERITY[r.intensity] : 'advisory',
        title: r.intensity ? `Community report: ${r.intensity} fog` : 'Community report',
        location: r.location,
        area: r.area,
        region: r.region,
        lat: r.lat,
        lng: r.lng,
        updatedAt: r.createdAt,
        verification: r.verification,
        source: `Community report by ${r.reporter}`,
        measurements: [
          ...(r.visibility ? [{ label: 'Est. visibility', value: r.visibility, unit: 'm' }] : []),
          { label: 'Confirmations', value: r.confirmations, unit: '' },
        ],
        note: r.description,
      }));
    const requests = state.requests.map((q) => ({
      id: q.id,
      kind: 'request',
      category: 'emergency',
      severity: q.status === 'resolved' ? 'normal' : URGENCY_SEVERITY[q.urgency],
      muted: q.status === 'resolved',
      title: `${q.people} people need ${q.category === 'clothes' ? 'warm clothes' : q.category}`,
      location: q.location,
      area: q.area,
      region: q.region,
      lat: q.lat,
      lng: q.lng,
      updatedAt: q.history[q.history.length - 1].at,
      verification: q.status === 'open' ? 'unverified' : 'verified',
      source: 'ColdSOS request',
      measurements: [
        { label: 'People', value: q.people, unit: '' },
        { label: 'Status', value: q.status.replace('_', ' '), unit: '' },
      ],
    }));
    return [...state.hazards.map((h) => ({ ...h, kind: 'sensor' })), ...reports, ...requests];
  }, [state.hazards, state.reports, state.requests]);

  const value = useMemo(() => ({ state, dispatch, toast, mapItems }), [state, toast, mapItems]);
  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
}

export function useAppState() {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
}
