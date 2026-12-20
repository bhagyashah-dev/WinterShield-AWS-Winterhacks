import { useEffect, useMemo, useState } from 'react';
import { MapPin, Trash2 } from 'lucide-react';
import { useAppState } from '@/state/AppState';
import { useAsync } from '@/hooks/useAsync';
import { PlaceSearch } from '@/components/location/PlaceSearch';
import { fetchLiveWeather } from '@/services/api';
import { buildBounds } from '@/lib/location';
import { alertsForBounds } from '@/lib/locationAlerts';
import { aqiBand, indianAqi } from '@/lib/aqi';
import { formatVisibility } from '@/lib/format';
import { Card, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertList } from '@/components/dashboard/AlertList';
import { MetricTile } from '@/components/dashboard/MetricTile';
import { Skeleton } from '@/components/ui/misc';

const STORAGE_KEY = 'wintershield-watchlist-v1';
const MAX_PLACES = 5;

function placeLabel(place) {
  return [place.name, place.admin2, place.admin1, place.country].filter(Boolean).join(', ');
}

function readWatchlist() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.slice(0, MAX_PLACES) : [];
  } catch {
    return [];
  }
}

function PlaceConditions({ place }) {
  const live = useAsync(
    () => fetchLiveWeather(place.bounds),
    [place.bounds],
    60 * 60 * 1000,
  );
  const current = live.data?.current;
  const aqi = current ? indianAqi(current.pm25, current.pm10) ?? current.aqi : null;
  const band = current ? aqiBand(aqi) : null;
  const visibility = current ? formatVisibility(current.visibility) : null;

  if (live.loading) return <Skeleton className="h-24" />;
  if (!current) return <p className="text-xs text-fg-3">Live conditions are unavailable for this place.</p>;

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      <MetricTile label="Temperature" value={current.temp} unit="°C" />
      <MetricTile label="Humidity" value={current.humidity} unit="%" />
      <MetricTile label="AQI" value={aqi} status={band.label} />
      <MetricTile label="Visibility" value={visibility.value} unit={visibility.unit} />
    </div>
  );
}

function PlaceCard({ place, alerts, mapItems, onRemove }) {
  const placeAlerts = alertsForBounds(alerts, mapItems, place.bounds, place.name);
  return (
    <Card>
      <div className="flex items-start justify-between gap-3 px-4 pt-4">
        <div className="min-w-0">
          <p className="flex items-center gap-2 text-sm font-medium"><MapPin className="size-4 shrink-0 text-primary" />{placeLabel(place)}</p>
          <p className="mt-1 text-xs text-fg-3">25 km alert boundary · {placeAlerts.length} alerts inside</p>
        </div>
        <Button type="button" variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => onRemove(place.id)} aria-label={`Remove ${place.name}`}>
          <Trash2 className="size-4" />
        </Button>
      </div>
      <div className="px-4 py-3"><PlaceConditions place={place} /></div>
      <div className="border-t border-line">
        <AlertList alerts={placeAlerts} loading={false} limit={3} dense />
      </div>
    </Card>
  );
}

export function LocationWatchlist() {
  const { state, mapItems } = useAppState();
  const [places, setPlaces] = useState(readWatchlist);
  const currentAlerts = useMemo(
    () => alertsForBounds(state.alerts, mapItems, state.location?.bounds),
    [state.alerts, mapItems, state.location?.bounds],
  );

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(places));
  }, [places]);

  const addPlace = (result) => {
    const place = {
      id: result.id,
      name: result.name,
      admin1: result.admin1,
      admin2: result.admin2,
      country: result.country,
      latitude: result.latitude,
      longitude: result.longitude,
      bounds: buildBounds(result.latitude, result.longitude),
    };
    setPlaces((items) => {
      if (items.length >= MAX_PLACES || items.some((item) => item.id === place.id)) return items;
      return [...items, place];
    });
  };

  return (
    <Card className="mt-4">
      <CardHeader title="Locations and alerts" description="Search places, add up to five, and see conditions inside each 25 km boundary." />
      <div className="px-4 pb-4">
        <div className="rounded-lg border border-line bg-canvas/40 p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium">
                <MapPin className="size-4 text-primary" />
                {state.location.source === 'live' ? `Your live location: ${state.location.name}` : state.location.name}
              </p>
              <p className="mt-1 text-xs text-fg-3">
                {state.location.source === 'region' ? 'Region centre' : state.location.area} · {state.settings.radius} km alert boundary · {currentAlerts.length} alerts inside
              </p>
            </div>
          </div>
          <div className="mt-3 border-t border-line pt-3">
            <AlertList alerts={currentAlerts} loading={false} limit={3} dense />
          </div>
        </div>

        <div className="mt-4">
          {places.length < MAX_PLACES ? (
            <PlaceSearch placeholder="Add a city, town or village in India" onSelect={addPlace} />
          ) : (
            <p className="text-xs text-fg-3">You are watching {MAX_PLACES} places. Remove one to add another.</p>
          )}
        </div>

        {places.length > 0 && (
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            {places.map((place) => (
              <PlaceCard key={place.id} place={place} alerts={state.alerts} mapItems={mapItems} onRemove={(id) => setPlaces((items) => items.filter((item) => item.id !== id))} />
            ))}
          </div>
        )}
        <p className="mt-3 text-2xs text-fg-3">{places.length}/{MAX_PLACES} saved places. Places are stored on this device.</p>
      </div>
    </Card>
  );
}
