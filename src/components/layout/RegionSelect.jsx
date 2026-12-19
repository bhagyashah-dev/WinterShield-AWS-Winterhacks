import { MapPin } from 'lucide-react';
import { REGIONS } from '@/data/regions';
import { useAppState } from '@/state/AppState';
import { cn } from '@/lib/utils';

export function RegionSelect({ className, id = 'region-select' }) {
  const { state, dispatch } = useAppState();
  return (
    <div className={cn('relative', className)}>
      <MapPin className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-primary" />
      <label htmlFor={id} className="sr-only">
        Location
      </label>
      <select
        id={id}
        value={state.region}
        onChange={(e) => dispatch({ type: 'region', region: e.target.value })}
        className="h-9 w-full appearance-none rounded-md border border-line bg-card pr-8 pl-8 text-sm text-fg hover:border-[#34445e] focus-visible:border-primary focus-visible:outline-none"
      >
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id}>
            {r.name}
          </option>
        ))}
      </select>
      <svg className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-fg-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
        <path d="m6 9 6 6 6-6" />
      </svg>
    </div>
  );
}
