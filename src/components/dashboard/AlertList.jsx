import { Link } from 'react-router-dom';
import { BellOff } from 'lucide-react';
import { CATEGORY_META } from '@/lib/categories';
import { SEVERITY_META } from '@/lib/severity';
import { SeverityBadge } from '@/components/ui/badge';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { timeAgo } from '@/lib/format';
import { ngosForAlert } from '@/lib/ngos';
import { useAppState } from '@/state/AppState';
import { NgoSupport } from '@/components/dashboard/NgoSupport';
import { cn } from '@/lib/utils';

export function AlertList({ alerts, loading, limit = 6, dense }) {
  const { state } = useAppState();
  if (loading) {
    return (
      <div className="space-y-3 px-4 pb-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-11" />
        ))}
      </div>
    );
  }
  if (!alerts.length) return <EmptyState icon={BellOff} title="No alerts here" description="Nothing has been issued for this area. Try another location." />;

  return (
    <ul className="divide-y divide-line">
      {alerts.slice(0, limit).map((a) => {
        const Icon = CATEGORY_META[a.category].icon;
        const request = state.requests.find((item) => item.id === a.hazardId);
        const support = ngosForAlert(a, state.requests, state.ngos, 3);
        return (
          <li key={a.id}>
            <Link to={`/alerts?focus=${a.id}`} className={cn('flex gap-3 px-4 hover:bg-elevated/50', dense ? 'py-2.5' : 'py-3')}>
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-md bg-elevated" style={{ color: SEVERITY_META[a.severity].color }}>
                <Icon className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2">
                  <span className={cn('line-clamp-1 text-sm', !a.read && 'font-medium')}>{a.title}</span>
                  <span className="shrink-0 text-2xs text-fg-3 tabular-nums">{timeAgo(a.issuedAt)}</span>
                </span>
                <span className="mt-1 flex items-center gap-2">
                  <SeverityBadge severity={a.severity} />
                  <span className="truncate text-xs text-fg-3">{a.location}</span>
                </span>
              </span>
            </Link>
            <NgoSupport ngos={support} service={request?.category} compact className="mx-4 mb-3" />
          </li>
        );
      })}
    </ul>
  );
}
