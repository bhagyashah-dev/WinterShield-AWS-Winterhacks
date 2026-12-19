import { MessageSquareText, ThumbsUp } from 'lucide-react';
import { CATEGORY_META } from '@/lib/categories';
import { VerificationBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { VERIFY_THRESHOLD } from '@/data/reports';
import { useAppState } from '@/state/AppState';
import { confirmCommunityReport } from '@/services/api';
import { timeAgo } from '@/lib/format';

export function ReportList({ reports, loading, limit = 5, allowConfirm }) {
  const { dispatch, toast } = useAppState();

  if (loading) {
    return (
      <div className="space-y-3 px-4 pb-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-16" />
        ))}
      </div>
    );
  }
  if (!reports.length) return <EmptyState icon={MessageSquareText} title="No community reports yet" description="Reports from people in this area will appear here." />;

  return (
    <ul className="divide-y divide-line">
      {reports.slice(0, limit).map((r) => {
        const Icon = CATEGORY_META[r.category].icon;
        return (
          <li key={r.id} className="px-4 py-3">
            <div className="flex items-center justify-between gap-2">
              <p className="flex min-w-0 items-center gap-1.5 text-sm font-medium">
                <Icon className="size-3.5 shrink-0 text-fg-3" />
                <span className="truncate">{r.location}</span>
              </p>
              <span className="shrink-0 text-2xs text-fg-3">{timeAgo(r.createdAt)}</span>
            </div>
            <p className="mt-1 line-clamp-2 text-xs text-fg-2">{r.description}</p>
            <div className="mt-2 flex items-center gap-3 text-2xs text-fg-3">
              <VerificationBadge status={r.verification} />
              <span>{r.reporter}</span>
              {r.visibility && <span className="tabular-nums">~{r.visibility} m visibility</span>}
              {allowConfirm && r.verification !== 'verified' && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto h-6 px-2 text-2xs"
                  onClick={async () => {
                    try {
                      await confirmCommunityReport(r.id);
                      dispatch({ type: 'reportConfirm', id: r.id });
                      toast('Report confirmed', `${Math.min(r.confirmations + 1, VERIFY_THRESHOLD)} of ${VERIFY_THRESHOLD} confirmations to verify.`, 'info');
                    } catch (err) {
                      toast('Confirmation not saved', `${err.message}. Try again.`, 'error');
                    }
                  }}
                >
                  <ThumbsUp className="!size-3" /> Confirm ({r.confirmations}/{VERIFY_THRESHOLD})
                </Button>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
