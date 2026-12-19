import { BadgeCheck, CircleDashed } from 'lucide-react';
import { SEVERITY_META } from '@/lib/severity';
import { cn } from '@/lib/utils';

export function Badge({ className, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 rounded-sm px-1.5 text-2xs font-medium whitespace-nowrap ring-1 ring-inset',
        className,
      )}
      {...props}
    />
  );
}

export function SeverityBadge({ severity, label, className }) {
  const meta = SEVERITY_META[severity] ?? SEVERITY_META.normal;
  const Icon = meta.icon;
  return (
    <Badge className={cn(meta.badge, className)}>
      <Icon className="size-3" aria-hidden />
      {label ?? meta.label}
    </Badge>
  );
}

export function VerificationBadge({ status, className }) {
  const verified = status === 'verified';
  const Icon = verified ? BadgeCheck : CircleDashed;
  return (
    <span className={cn('inline-flex items-center gap-1 text-2xs', verified ? 'text-success' : 'text-fg-3', className)}>
      <Icon className="size-3" aria-hidden />
      {verified ? 'Verified' : 'Unverified'}
    </span>
  );
}
