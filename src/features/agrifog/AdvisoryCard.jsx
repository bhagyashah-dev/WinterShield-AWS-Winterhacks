import { SeverityBadge } from '@/components/ui/badge';

export function AdvisoryCard({ advisory }) {
  return (
    <article className="rounded-lg border border-line bg-canvas/40 p-4">
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-medium">{advisory.title}</h3>
        <SeverityBadge severity={advisory.severity} />
      </div>
      <dl className="mt-3 space-y-2.5 text-sm">
        <div>
          <dt className="text-xs text-fg-3">What we detected</dt>
          <dd className="text-fg">{advisory.detected}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-3">Why it matters</dt>
          <dd className="text-fg-2">{advisory.why}</dd>
        </div>
        <div>
          <dt className="text-xs text-fg-3">What you can consider</dt>
          <dd className="text-fg-2">{advisory.action}</dd>
        </div>
      </dl>
    </article>
  );
}
