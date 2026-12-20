import { useState } from 'react';
import { Loader2, LocateFixed, MapPin, X } from 'lucide-react';
import { regionFor } from '@/data/regions';
import { reverseGeocode } from '@/services/places';
import { PlaceSearch } from './PlaceSearch';
import { cn } from '@/lib/utils';

/** Turns the app's chosen location into a form value, when it is a real place. */
export function placeFromLocation(location) {
  if (location?.source !== 'search' && location?.source !== 'live') return null;
  return {
    id: location.id ?? `pt-${location.latitude}-${location.longitude}`,
    name: location.name,
    area: location.area,
    latitude: location.latitude,
    longitude: location.longitude,
    region: regionFor(location.latitude, location.longitude),
  };
}

/**
 * Location input for the report and request forms: current GPS position,
 * any place in India, or one of the monitored roads and stations.
 */
export function PlaceField({ id, value, onChange, invalid, knownLabel }) {
  const [locating, setLocating] = useState(false);
  const [gpsError, setGpsError] = useState('');

  const useGps = () => {
    if (!navigator.geolocation) {
      setGpsError('This browser cannot share your location. Search for the place instead.');
      return;
    }
    setLocating(true);
    setGpsError('');
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const named = await reverseGeocode(coords.latitude, coords.longitude);
        onChange({
          id: `gps-${coords.latitude.toFixed(4)}-${coords.longitude.toFixed(4)}`,
          ...named,
          latitude: coords.latitude,
          longitude: coords.longitude,
          region: regionFor(coords.latitude, coords.longitude),
          exact: true,
        });
        setLocating(false);
      },
      () => {
        setLocating(false);
        setGpsError('Location access is blocked. Search for the place instead.');
      },
      { enableHighAccuracy: true, timeout: 15000 },
    );
  };

  if (value) {
    return (
      <div className={cn('flex items-center gap-3 rounded-md border bg-canvas px-3 py-2', invalid ? 'border-critical' : 'border-line')}>
        <MapPin className="size-4 shrink-0 text-primary" />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm text-fg">{value.name}</p>
          <p className="truncate text-2xs text-fg-3">
            {value.area} · {value.latitude.toFixed(4)}, {value.longitude.toFixed(4)}
          </p>
        </div>
        <button type="button" onClick={() => onChange(null)} className="grid size-7 place-items-center rounded text-fg-3 hover:bg-elevated hover:text-fg" aria-label="Change location">
          <X className="size-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={useGps}
        disabled={locating}
        className="flex h-9 w-full items-center gap-2 rounded-md border border-line bg-card px-3 text-sm text-fg hover:bg-elevated disabled:opacity-60"
      >
        {locating ? <Loader2 className="size-4 animate-spin text-primary" /> : <LocateFixed className="size-4 text-primary" />}
        {locating ? 'Finding your location…' : 'Use my current location'}
      </button>
      {gpsError && <p className="text-xs text-warning">{gpsError}</p>}
      <PlaceSearch id={id} includeKnown placeholder={knownLabel ?? 'Or search any road, city, town or village in India'} onSelect={onChange} />
    </div>
  );
}
