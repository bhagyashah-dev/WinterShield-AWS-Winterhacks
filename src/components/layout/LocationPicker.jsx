import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, LocateFixed, Loader2, MapPin, Navigation } from 'lucide-react';
import { REGIONS } from '@/data/regions';
import { useAppState } from '@/state/AppState';
import { PlaceSearch } from '@/components/location/PlaceSearch';
import { cn } from '@/lib/utils';

const STATUS_TEXT = {
  locating: 'Finding your location…',
  denied: 'Location access is blocked. Allow it in your browser’s site settings, then try again.',
  unsupported: 'This browser cannot share your location.',
};

export function locationLabel(location) {
  if (!location) return '';
  return location.source === 'live' ? `${location.name} (live)` : location.name;
}

/** Header control: live location, any place in India, or a monitored region. */
export function LocationPicker({ className, align = 'right' }) {
  const { state, selectRegion, selectPlace, startLiveLocation } = useAppState();
  const [open, setOpen] = useState(false);
  const root = useRef(null);
  const { location, locationStatus } = state;
  const isLive = location.source === 'live';

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => !root.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  // Close once a live fix arrives.
  useEffect(() => {
    if (locationStatus === 'live') setOpen(false);
  }, [locationStatus, location.latitude]);

  const Icon = isLive ? Navigation : MapPin;

  return (
    <div ref={root} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        className="flex h-9 w-full items-center gap-2 rounded-md border border-line bg-card pr-2 pl-2.5 text-sm text-fg hover:border-[#34445e] focus-visible:border-primary focus-visible:outline-none"
      >
        <Icon className={cn('size-4 shrink-0', isLive ? 'text-success' : 'text-primary')} />
        <span className="min-w-0 flex-1 truncate text-left">{locationLabel(location)}</span>
        <ChevronDown className="size-4 shrink-0 text-fg-3" />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose location"
          className={cn(
            'absolute top-11 z-[1000] w-[min(22rem,calc(100vw-2rem))] rounded-lg border border-line bg-sidebar p-3 shadow-xl',
            align === 'right' ? 'right-0' : 'left-0',
          )}
        >
          <button
            type="button"
            onClick={startLiveLocation}
            disabled={locationStatus === 'locating'}
            className={cn(
              'flex w-full items-center gap-3 rounded-md border px-3 py-2.5 text-left',
              isLive ? 'border-success/40 bg-success/10' : 'border-line bg-card hover:bg-elevated',
            )}
          >
            {locationStatus === 'locating' ? (
              <Loader2 className="size-4 shrink-0 animate-spin text-primary" />
            ) : (
              <LocateFixed className={cn('size-4 shrink-0', isLive ? 'text-success' : 'text-primary')} />
            )}
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-medium">{isLive ? 'Following your live location' : 'Use my live location'}</span>
              <span className="block truncate text-2xs text-fg-3">
                {isLive ? `${location.name}, ${location.area}` : 'Every page, map and reading follows where you are'}
              </span>
            </span>
          </button>
          {STATUS_TEXT[locationStatus] && (
            <p className={cn('mt-2 text-xs', locationStatus === 'locating' ? 'text-fg-3' : 'text-warning')}>{STATUS_TEXT[locationStatus]}</p>
          )}

          <p className="mt-4 mb-1.5 text-xs font-medium text-fg-2">Search a place</p>
          <PlaceSearch
            autoFocus
            onSelect={(place) => {
              selectPlace(place);
              setOpen(false);
            }}
          />

          <p className="mt-4 mb-1 text-xs font-medium text-fg-2">Monitored regions</p>
          <ul>
            {REGIONS.map((r) => {
              const selected = location.source === 'region' && state.region === r.id;
              return (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => {
                      selectRegion(r.id);
                      setOpen(false);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-elevated"
                  >
                    <span className="flex-1">
                      {r.name}
                      <span className="ml-2 text-2xs text-fg-3">{r.description}</span>
                    </span>
                    {selected && <Check className="size-4 text-primary" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
