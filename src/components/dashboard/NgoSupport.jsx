import { Building2 } from 'lucide-react';
import { ASSISTANCE_CATEGORIES } from '@/data/coldsos';
import { cn } from '@/lib/utils';

export function NgoSupport({ ngos, service, compact = false, className }) {
  if (!ngos?.length) return null;
  const serviceLabel = ASSISTANCE_CATEGORIES.find((item) => item.id === service)?.label ?? service;

  return (
    <div className={cn('rounded-md border border-line bg-elevated/40 p-3', className)}>
      <p className="flex items-center gap-2 text-xs font-medium text-fg">
        <Building2 className="size-4 text-teal" />
        Nearby support for {serviceLabel}
      </p>
      <ul className={cn('mt-2 grid gap-2', compact ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-1 sm:grid-cols-3')}>
        {ngos.map((ngo) => (
          <li key={ngo.id} className="min-w-0 rounded-md border border-line bg-card px-3 py-2">
            <p className="truncate text-xs font-medium text-fg">{ngo.name}</p>
            <p className="mt-1 text-2xs text-fg-3">
              {ngo.distance.toFixed(1)} km away{ngo.area ? ` · ${ngo.area}` : ''}
            </p>
          </li>
        ))}
      </ul>
    </div>
  );
}
