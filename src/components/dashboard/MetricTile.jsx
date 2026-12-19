import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Compact reading: label, value with unit, optional change and status line. */
export function MetricTile({ icon: Icon, label, value, unit, delta, deltaUnit = '', status, statusClass, className }) {
  const up = delta > 0;
  return (
    <div className={cn('rounded-lg border border-line bg-canvas/40 p-3', className)}>
      <p className="flex items-center gap-1.5 text-xs text-fg-2">
        {Icon && <Icon className="size-3.5 text-fg-3" />}
        {label}
      </p>
      <p className="mt-1.5 text-xl font-medium tabular-nums">
        {value}
        {unit && <span className="ml-0.5 text-xs font-normal text-fg-3">{unit}</span>}
      </p>
      <div className="mt-1 flex items-center justify-between gap-2 text-2xs">
        {status && <span className={cn('truncate', statusClass ?? 'text-fg-3')}>{status}</span>}
        {delta != null && delta !== 0 && (
          <span className="ml-auto flex items-center text-fg-3 tabular-nums" title="Change over the last 3 hours">
            {up ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
            {Math.abs(delta)}
            {deltaUnit}
          </span>
        )}
      </div>
    </div>
  );
}
