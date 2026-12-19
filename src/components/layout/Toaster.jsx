import { CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { useAppState } from '@/state/AppState';

export function Toaster() {
  const { state } = useAppState();
  return (
    <div aria-live="polite" className="pointer-events-none fixed right-4 bottom-20 z-[1100] flex w-80 flex-col gap-2 md:bottom-4">
      {state.toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex gap-3 rounded-lg border border-line bg-elevated p-3 shadow-xl">
          {t.tone === 'success' ? (
            <CircleCheck className="size-4 shrink-0 text-success" />
          ) : t.tone === 'error' ? (
            <TriangleAlert className="size-4 shrink-0 text-critical" />
          ) : (
            <Info className="size-4 shrink-0 text-primary" />
          )}
          <div>
            <p className="text-sm font-medium">{t.title}</p>
            {t.description && <p className="text-xs text-fg-2">{t.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
