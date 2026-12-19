import { CATEGORY_META } from '@/lib/categories';
import { SeverityBadge, VerificationBadge } from '@/components/ui/badge';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { timeAgo } from '@/lib/format';
import { MapPinOff } from 'lucide-react';

/**
 * Table of affected locations. `onSelect` lets a page focus the item on its map.
 * `columns` can add a module-specific reading column.
 */
export function LocationsTable({ rows, loading, onSelect, readingLabel = 'Key reading' }) {
  if (loading) return <div className="space-y-2 px-4 pb-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-9" />)}</div>;
  if (!rows.length) return <EmptyState icon={MapPinOff} title="No affected locations" description="No hazards are active for this area." />;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-y border-line bg-canvas/40 text-xs text-fg-3">
            <th className="px-4 py-2 font-medium">Location</th>
            <th className="px-4 py-2 font-medium">Primary hazard</th>
            <th className="px-4 py-2 font-medium">{readingLabel}</th>
            <th className="px-4 py-2 font-medium">Severity</th>
            <th className="px-4 py-2 font-medium">Status</th>
            <th className="px-4 py-2 text-right font-medium">Last updated</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((r) => {
            const Icon = CATEGORY_META[r.category].icon;
            const p = r.primary ?? r.measurements?.[0];
            return (
              <tr
                key={r.id}
                className={onSelect ? 'cursor-pointer hover:bg-elevated/50' : undefined}
                onClick={onSelect ? () => onSelect(r.id) : undefined}
                onKeyDown={onSelect ? (e) => e.key === 'Enter' && onSelect(r.id) : undefined}
                tabIndex={onSelect ? 0 : undefined}
              >
                <td className="px-4 py-2.5">
                  <p className="font-medium">{r.location}</p>
                  <p className="text-xs text-fg-3">{r.area}</p>
                </td>
                <td className="px-4 py-2.5 text-fg-2">
                  <span className="flex items-center gap-1.5">
                    <Icon className="size-3.5 text-fg-3" />
                    {CATEGORY_META[r.category].hazardLabel}
                  </span>
                </td>
                <td className="px-4 py-2.5 tabular-nums">
                  {p ? (
                    <>
                      {p.value}
                      <span className="ml-0.5 text-xs text-fg-3">{p.unit}</span>
                      <span className="ml-1.5 text-xs text-fg-3">{p.label}</span>
                    </>
                  ) : (
                    '—'
                  )}
                </td>
                <td className="px-4 py-2.5">
                  <SeverityBadge severity={r.severity} />
                </td>
                <td className="px-4 py-2.5">
                  <VerificationBadge status={r.verification} />
                </td>
                <td className="px-4 py-2.5 text-right text-xs text-fg-3 tabular-nums">{timeAgo(r.updatedAt)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
