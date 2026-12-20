import { LocationPicker } from '@/components/layout/LocationPicker';

/** Page title block. Region selector appears here on mobile (it lives in the header on larger screens). */
export function PageHeader({ title, description, actions, showRegion = true }) {
  return (
    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-2xl font-medium tracking-tight">{title}</h2>
        {description && <p className="mt-1 text-sm text-fg-2">{description}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {showRegion && <LocationPicker className="w-full sm:w-60 md:hidden" align="left" />}
        {actions}
      </div>
    </div>
  );
}
