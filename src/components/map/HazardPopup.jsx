import { Link } from 'react-router-dom';
import { MapPin } from 'lucide-react';
import { CATEGORY_META } from '@/lib/categories';
import { SeverityBadge, VerificationBadge } from '@/components/ui/badge';
import { timeAgo } from '@/lib/format';

export function HazardPopup({ item }) {
  const cat = CATEGORY_META[item.category];
  const Icon = cat.icon;
  return (
    <div>
      <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5 pr-8 text-xs text-fg-2">
        <Icon className="size-3.5 text-primary" />
        {cat.hazardLabel}
      </div>
      <div className="space-y-2.5 px-3.5 py-3">
        <div>
          <p className="text-sm font-medium text-fg">{item.title}</p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-fg-2">
            <MapPin className="size-3" />
            {item.location}, {item.area}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <SeverityBadge severity={item.severity} />
          <VerificationBadge status={item.verification} />
        </div>
        <dl className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-md bg-canvas/60 p-2.5">
          {item.measurements.map((m) => (
            <div key={m.label}>
              <dt className="text-2xs text-fg-3">{m.label}</dt>
              <dd className="text-sm font-medium text-fg capitalize tabular-nums">
                {m.value}
                {m.unit && <span className="ml-0.5 text-xs font-normal text-fg-2">{m.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
        {item.note && <p className="text-xs text-fg-2">“{item.note}”</p>}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-line px-3.5 py-2.5">
        <div className="text-2xs leading-4 text-fg-3">
          <p>Updated {timeAgo(item.updatedAt)}</p>
          <p>{item.source}</p>
        </div>
        <Link to={cat.path} className="text-xs font-medium !text-primary hover:underline">
          Open {cat.module}
        </Link>
      </div>
    </div>
  );
}
