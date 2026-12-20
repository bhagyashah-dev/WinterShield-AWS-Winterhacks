/**
 * Data access layer.
 *
 * Every screen reads and writes through these functions only.
 *
 * - Without VITE_API_URL: demonstration data, resolved after a short delay.
 * - With VITE_API_URL set to the backend's ApiUrl output (see backend/README.md),
 *   hazards, alerts, reports and ColdSOS requests come from API Gateway + Lambda
 *   + DynamoDB:
 *
 *     GET   /bootstrap
 *     POST  /reports
 *     POST  /reports/{id}/confirm
 *     POST  /requests
 *     PATCH /requests/{id}
 *
 * Weather and AQI series stay on demo data until the backend adds a
 * /regions/{id}/snapshot endpoint.
 *
 * Return shapes are the same in both modes, so the UI does not change.
 */
import { HAZARDS } from '@/data/hazards';
import { ALERTS } from '@/data/alerts';
import { COMMUNITY_REPORTS } from '@/data/reports';
import { REQUESTS, NGOS, VOLUNTEERS } from '@/data/coldsos';
import { hourlySeries, dailyAqi, dailyWeather, currentConditions } from '@/data/series';
import { formatBounds } from '@/lib/location';
import { indianAqi } from '@/lib/aqi';
import { fetchOpenMeteoArea } from '../../backend/src/services/openMeteo.mjs';
import { round } from '@/lib/utils';

const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '');
// Optional: a deployed WinterShield weather API. Without it the browser calls
// Open-Meteo directly (it allows cross-origin requests and needs no key).
const WEATHER_API_URL = import.meta.env.VITE_WEATHER_API_URL?.replace(/\/$/, '') ?? null;
export const DATA_MODE = API_URL ? 'api' : 'demo';
export const DEMO_SOURCE_NOTE = 'Demonstration data. Readings are simulated, not live.';

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => structuredClone(v);
const newId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;

async function http(path, { method = 'GET', body } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: body ? { 'content-type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data;
}

export async function fetchBootstrap() {
  if (API_URL) return http('/bootstrap');
  await wait(450);
  let ngos = NGOS;
  try {
    // Shelters, food banks and care homes across India, mapped from OpenStreetMap.
    const osm = WEATHER_API_URL
      ? await fetch(`${WEATHER_API_URL}/ngos`).then((r) => (r.ok ? r.json() : []))
      : (await import('../../backend/src/data/ngos.json')).default;
    if (Array.isArray(osm) && osm.length) ngos = osm;
  } catch (error) {
    console.warn('OpenStreetMap support locations unavailable, using demo NGOs.', error);
  }
  return clone({
    hazards: HAZARDS,
    alerts: ALERTS,
    reports: COMMUNITY_REPORTS,
    requests: REQUESTS,
    ngos,
    volunteers: VOLUNTEERS,
  });
}

/** Today's date in India (the feed uses Asia/Kolkata local times). */
function todayIST() {
  return new Date(Date.now() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
}

const weatherCache = new Map();
const WEATHER_TTL = 10 * 60 * 1000;

async function loadLiveWeather(key) {
  if (!WEATHER_API_URL) return fetchOpenMeteoArea(key);
  const response = await fetch(`${WEATHER_API_URL}/weather?bounds=${encodeURIComponent(key)}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error ?? `Weather service failed (${response.status})`);
  return data;
}

/** Live weather and air quality for an area. Pages share one request per area for ten minutes. */
export function fetchLiveWeather(bounds) {
  const key = formatBounds(bounds);
  const hit = weatherCache.get(key);
  if (hit && Date.now() - hit.at < WEATHER_TTL) return hit.promise;
  const promise = loadLiveWeather(key).catch((error) => {
    weatherCache.delete(key);
    throw error;
  });
  weatherCache.set(key, { at: Date.now(), promise });
  return promise;
}

export async function fetchRegionSnapshot(regionId, bounds) {
  if (bounds) {
    try {
      const live = await fetchLiveWeather(bounds);
      const series = live.hourly ?? [];
      const airSeries = live.airHourly ?? [];
      const airByTime = new Map(airSeries.map((item) => [item.time, item]));
      const currentIndex = series.findIndex((item) => item.time >= live.observedAt);
      const index = currentIndex >= 0 ? currentIndex : Math.max(0, series.length - 1);
      const previous = series[Math.max(0, index - 3)] ?? series[index];
      const current = live.current ?? {};
      const delta = (value, base) => round((value ?? 0) - (base ?? 0), 1);
      // Indian National AQI from PM2.5 and PM10 (Open-Meteo's own index is the US scale).
      const naqi = (air) => (air ? indianAqi(air.pm25, air.pm10) : null);
      const aqiNow = indianAqi(current.pm25, current.pm10) ?? current.aqi;
      const airBefore = airByTime.get(previous?.time);
      return {
        regionId,
        source: live.source,
        observedAt: live.observedAt,
        current: {
          temp: current.temp,
          humidity: current.humidity,
          aqi: aqiNow,
          visibility: current.visibility,
          wind: current.wind,
          pm25: current.pm25,
          pm10: current.pm10,
          dewPoint: current.dewPoint,
          delta: {
            temp: delta(current.temp, previous?.temp),
            humidity: delta(current.humidity, previous?.humidity),
            aqi: naqi(airBefore) != null ? aqiNow - naqi(airBefore) : 0,
            visibility: delta(current.visibility, previous?.visibility),
          },
        },
        // The feed also holds a week of forecast: take the 24 hours up to now.
        hourly: series.slice(Math.max(0, index - 23), index + 1).map((item) => ({
          time: item.time,
          label: new Date(item.time).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
          temp: item.temp,
          humidity: item.humidity,
          visibility: item.visibility,
          aqi: naqi(airByTime.get(item.time)) ?? aqiNow,
        })),
        liveArea: { bounds: live.bounds, locations: live.locations ?? [] },
      };
    } catch (error) {
      console.warn('Live weather unavailable, using demo data.', error);
    }
  }

  await wait(300);
  const current = currentConditions(regionId);
  return {
    regionId,
    source: 'Demo station network',
    observedAt: current.observedAt,
    current,
    hourly: hourlySeries(regionId),
  };
}

export async function fetchAqiHistory(regionId, bounds) {
  if (bounds) {
    try {
      const live = await fetchLiveWeather(bounds);
      const days = new Map();
      const today = todayIST();
      for (const item of live.airHourly ?? []) {
        const date = item.time.slice(0, 10);
        if (date > today) continue;
        if (!days.has(date)) days.set(date, { date, aqi: [], pm25: [], pm10: [] });
        const day = days.get(date);
        day.aqi.push(item.aqi);
        day.pm25.push(item.pm25);
        day.pm10.push(item.pm10);
      }
      const average = (values) => {
        const valid = values.filter(Number.isFinite);
        return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null;
      };
      return [...days.values()].map((day) => ({
        date: `${day.date}T12:00:00`,
        label: new Date(`${day.date}T12:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
        // 24-hour averages, which is how CPCB defines the index.
        aqi: indianAqi(average(day.pm25), average(day.pm10)) ?? Math.round(average(day.aqi)),
        pm25: Math.round(average(day.pm25)),
        pm10: Math.round(average(day.pm10)),
      }));
    } catch (error) {
      console.warn('Live AQI history unavailable, using demo data.', error);
    }
  }

  await wait(300);
  return dailyAqi(regionId, 30);
}

export async function fetchAgriWeather(regionId, bounds) {
  if (bounds) {
    try {
      const live = await fetchLiveWeather(bounds);
      const days = new Map();
      const today = todayIST();
      for (const item of live.hourly ?? []) {
        const date = item.time.slice(0, 10);
        if (date > today) continue;
        if (!days.has(date)) days.set(date, { date, temps: [], humidity: [], dewPoint: [], fogHours: 0 });
        const day = days.get(date);
        day.temps.push(item.temp);
        day.humidity.push(item.humidity);
        day.dewPoint.push(item.dewPoint);
        if (item.visibility != null && item.visibility < 1000) day.fogHours += 1;
      }
      const average = (values) => {
        const valid = values.filter(Number.isFinite);
        return valid.length ? valid.reduce((sum, value) => sum + value, 0) / valid.length : null;
      };
      return [...days.values()].slice(-7).map((day) => ({
        date: `${day.date}T12:00:00`,
        label: new Date(`${day.date}T12:00:00`).toLocaleDateString('en-IN', { weekday: 'short' }),
        tMin: round(Math.min(...day.temps.filter(Number.isFinite)), 1),
        tMax: round(Math.max(...day.temps.filter(Number.isFinite)), 1),
        humidity: round(average(day.humidity)),
        dewPoint: round(average(day.dewPoint), 1),
        fogHours: day.fogHours,
      }));
    } catch (error) {
      console.warn('Live agro-weather unavailable, using demo data.', error);
    }
  }

  await wait(300);
  return dailyWeather(regionId, 7);
}

export async function submitCommunityReport(input) {
  if (API_URL) return http('/reports', { method: 'POST', body: { ...input, reporter: input.reporter ?? 'Community member' } });
  await wait(500);
  return {
    ...input,
    id: newId('cr'),
    reporter: input.reporter ?? 'Community member',
    createdAt: new Date().toISOString(),
    verification: 'unverified',
    confirmations: 0,
  };
}

export async function confirmCommunityReport(id) {
  if (API_URL) return http(`/reports/${id}/confirm`, { method: 'POST' });
  await wait(200);
  return { id };
}

/** Control room verification: counts as the confirmations still missing. */
export async function verifyCommunityReport(id, missing) {
  if (API_URL) {
    for (let i = 0; i < missing; i += 1) await http(`/reports/${id}/confirm`, { method: 'POST' });
    return { id };
  }
  await wait(200);
  return { id };
}

export async function createAssistanceRequest(input) {
  if (API_URL) return http('/requests', { method: 'POST', body: input });
  await wait(500);
  const now = new Date().toISOString();
  return {
    ...input,
    id: newId('cs'),
    status: 'open',
    assignee: null,
    createdAt: now,
    history: [{ status: 'open', at: now }],
  };
}

export async function updateAssistanceRequest(id, status, assignee) {
  if (API_URL) return http(`/requests/${id}`, { method: 'PATCH', body: { status, assignee } });
  await wait(250);
  return { id, status, assignee, at: new Date().toISOString() };
}

export async function saveSettings(settings) {
  await wait(400);
  return settings;
}
