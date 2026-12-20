import { BadgeCheck, MessageSquareText, ThumbsUp } from 'lucide-react';
import { CATEGORY_META } from '@/lib/categories';
import { VerificationBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { VERIFY_THRESHOLD } from '@/data/reports';
import { useAppState } from '@/state/AppState';
import { useAuth } from '@/state/Auth';
import { canConfirmReport, canVerifyReport } from '@/lib/permissions';
import { confirmCommunityReport, verifyCommunityReport } from '@/services/api';
import { timeAgo } from '@/lib/format';

export function ReportList({ reports, loading, limit = 5, allowConfirm }) {
  const { dispatch, toast } = useAppState();
  const { user } = useAuth();

  const verify = async (r) => {
    try {
      await verifyCommunityReport(r.id, Math.max(0, VERIFY_THRESHOLD - r.confirmations));
      dispatch({ type: 'reportVerify', id: r.id, by: user.name });
      toast('Report verified', `${r.location} is now shown as verified.`);
    } catch (err) {
      toast('Report not verified', `${err.message}. Try again.`, 'error');
    }
  };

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
        const confirm = canConfirmReport(user, r);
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
              <span>{r.reporterId === user?.id ? `${r.reporter} (you)` : r.reporter}</span>
              {r.visibility && <span className="tabular-nums">~{r.visibility} m visibility</span>}
              {allowConfirm && (
                <span className="ml-auto flex items-center gap-1">
                  {!confirm.allowed && confirm.reason && <span>{confirm.reason}</span>}
                  {confirm.allowed && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-6 px-2 text-2xs"
                      onClick={async () => {
                        try {
                          await confirmCommunityReport(r.id);
                          dispatch({ type: 'reportConfirm', id: r.id, userId: user.id });
                          toast('Report confirmed', `${Math.min(r.confirmations + 1, VERIFY_THRESHOLD)} of ${VERIFY_THRESHOLD} confirmations to verify.`, 'info');
                        } catch (err) {
                          toast('Confirmation not saved', `${err.message}. Try again.`, 'error');
                        }
                      }}
                    >
                      <ThumbsUp className="!size-3" /> Confirm ({r.confirmations}/{VERIFY_THRESHOLD})
                    </Button>
                  )}
                  {canVerifyReport(user, r) && (
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-2xs text-success" onClick={() => verify(r)}>
                      <BadgeCheck className="!size-3" /> Verify now
                    </Button>
                  )}
                </span>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
