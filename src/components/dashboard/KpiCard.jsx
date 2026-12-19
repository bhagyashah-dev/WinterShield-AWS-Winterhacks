import { Link } from 'react-router-dom';
import { Card } from '@/components/ui/card';
import { SeverityBadge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/misc';
import { SEVERITY_META, SEVERITY_ORDER } from '@/lib/severity';

/** Thin distribution bar: how many items sit at each severity. */
export function SeverityBar({ counts }) {
  const total = SEVERITY_ORDER.reduce((s, k) => s + (counts[k] ?? 0), 0) || 1;
  return (
    <div
      className="flex h-1 gap-0.5 overflow-hidden rounded-full"
      role="img"
      aria-label={SEVERITY_ORDER.filter((k) => counts[k]).map((k) => `${counts[k]} ${SEVERITY_META[k].label.toLowerCase()}`).join(', ')}
    >
      {SEVERITY_ORDER.filter((k) => counts[k]).map((k) => (
        <span key={k} style={{ width: `${(counts[k] / total) * 100}%`, background: SEVERITY_META[k].color }} />
      ))}
    </div>
  );
}

export function KpiCard({ icon: Icon, label, value, unit, severity, badgeLabel, description, indicator, to, loading }) {
  const body = (
    <Card className="flex h-full flex-col gap-3 p-4 transition-colors hover:border-[#34445e]">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-sm text-fg-2">
          <span className="grid size-7 place-items-center rounded-md bg-elevated">
            <Icon className="size-4 text-primary" />
          </span>
          {label}
        </span>
        {!loading && severity && <SeverityBadge severity={severity} label={badgeLabel} />}
      </div>
      {loading ? (
        <>
          <Skeleton className="h-8 w-20" />
          <Skeleton className="h-3 w-full" />
        </>
      ) : (
        <>
          <p className="text-3xl font-medium tracking-tight tabular-nums">
            {value}
            {unit && <span className="ml-1 text-sm font-normal text-fg-3">{unit}</span>}
          </p>
          <p className="line-clamp-2 min-h-8 text-xs text-fg-2">{description}</p>
          <div className="mt-auto">{indicator}</div>
        </>
      )}
    </Card>
  );
  return to ? (
    <Link to={to} className="block rounded-xl">
      {body}
    </Link>
  ) : (
    body
  );
}
