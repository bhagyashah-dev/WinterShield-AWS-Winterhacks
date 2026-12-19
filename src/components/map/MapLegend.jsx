import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { SEVERITY_META, SEVERITY_ORDER } from '@/lib/severity';
import { cn } from '@/lib/utils';

export function MapLegend({ defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="absolute bottom-3 left-3 z-[500] rounded-md border border-line bg-sidebar/95 text-2xs text-fg-2">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-2.5 py-1.5 font-medium text-fg"
      >
        Legend
        <ChevronDown className={cn('size-3.5 text-fg-3 transition-transform', !open && '-rotate-90')} />
      </button>
      {open && (
        <div className="space-y-2 border-t border-line px-2.5 py-2">
          <ul className="space-y-1">
            {SEVERITY_ORDER.map((s) => (
              <li key={s} className="flex items-center gap-2">
                <span className="size-2 rounded-full" style={{ background: SEVERITY_META[s].color }} />
                {SEVERITY_META[s].label}
              </li>
            ))}
          </ul>
          <ul className="space-y-1 border-t border-line pt-2">
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-full border border-fg-2" /> Sensor or report
            </li>
            <li className="flex items-center gap-2">
              <span className="size-2.5 rounded-[3px] border border-fg-2" /> Help request
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}
