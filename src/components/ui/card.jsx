import { cn } from '@/lib/utils';

export function Card({ className, ...props }) {
  return <section className={cn('rounded-xl border border-line bg-card', className)} {...props} />;
}

/** Standard card header: title, optional description, optional action on the right. */
export function CardHeader({ title, description, action, className }) {
  return (
    <header className={cn('flex items-start justify-between gap-3 px-4 pt-4 pb-3', className)}>
      <div className="min-w-0">
        <h2 className="text-base font-medium text-fg">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-fg-3">{description}</p>}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </header>
  );
}

export function CardBody({ className, ...props }) {
  return <div className={cn('px-4 pb-4', className)} {...props} />;
}
