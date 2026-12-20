import { useState } from 'react';
import { Users, MapPin, Loader2, Check, Lock } from 'lucide-react';
import { ASSISTANCE_CATEGORIES, REQUEST_STATUS, URGENCY } from '@/data/coldsos';
import { SeverityBadge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { updateAssistanceRequest } from '@/services/api';
import { useAppState } from '@/state/AppState';
import { useAuth } from '@/state/Auth';
import { canAdvanceRequest, canSeeRequester } from '@/lib/permissions';
import { timeAgo } from '@/lib/format';
import { nearestNgos } from '@/lib/ngos';
import { NgoSupport } from '@/components/dashboard/NgoSupport';
import { cn } from '@/lib/utils';

const NEXT = {
  open: { status: 'accepted', label: 'Accept request', variant: 'primary', toast: 'Request accepted' },
  accepted: { status: 'in_progress', label: 'Mark in progress', variant: 'secondary', toast: 'Marked in progress' },
  in_progress: { status: 'resolved', label: 'Mark resolved', variant: 'success', toast: 'Marked resolved' },
};

function StatusSteps({ status }) {
  const idx = REQUEST_STATUS.findIndex((s) => s.id === status);
  return (
    <ol className="flex items-center gap-1" aria-label={`Status: ${REQUEST_STATUS[idx].label}`}>
      {REQUEST_STATUS.map((s, i) => (
        <li key={s.id} className="flex items-center gap-1">
          <span
            className={cn(
              'grid size-4 place-items-center rounded-full text-[9px]',
              i < idx && 'bg-success/20 text-success',
              i === idx && (status === 'resolved' ? 'bg-success text-canvas' : 'bg-primary text-canvas'),
              i > idx && 'bg-elevated text-fg-3',
            )}
          >
            {i < idx || status === 'resolved' ? <Check className="size-2.5" strokeWidth={3} /> : i + 1}
          </span>
          <span className={cn('text-2xs', i === idx ? 'text-fg' : 'text-fg-3', i !== idx && 'hidden sm:inline')}>{s.label}</span>
          {i < REQUEST_STATUS.length - 1 && <span className="mx-0.5 h-px w-3 bg-line" />}
        </li>
      ))}
    </ol>
  );
}

export function RequestCard({ request }) {
  const { state, dispatch, toast } = useAppState();
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const permission = canAdvanceRequest(user, request);
  const showName = canSeeRequester(user, request);
  const urgency = URGENCY.find((u) => u.id === request.urgency);
  const category = ASSISTANCE_CATEGORIES.find((c) => c.id === request.category);
  const next = NEXT[request.status];
  const support = nearestNgos(state.ngos, { lat: request.lat, lng: request.lng }, { service: request.category, limit: 3 });

  const advance = async () => {
    setBusy(true);
    // Whoever accepts a request becomes its handler; later steps keep that handler.
    const assignee = request.assignee ?? user.assigneeLabel;
    try {
      await updateAssistanceRequest(request.id, next.status, assignee);
      dispatch({ type: 'requestStatus', id: request.id, status: next.status, assignee });
      toast(next.toast, `${category.label} for ${request.people} at ${request.location}.`);
    } catch (err) {
      toast('Status not updated', `${err.message}. Try again.`, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={cn('px-4 py-3.5', request.status === 'resolved' && 'opacity-70')}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-sm font-medium">
            {category.label} for {request.people} {request.people === 1 ? 'person' : 'people'}
          </p>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-fg-3">
            <span className="flex items-center gap-1"><MapPin className="size-3" />{request.location}, {request.area}</span>
            <span className="flex items-center gap-1" title={showName ? undefined : 'Only responders see who asked for help'}>
              <Users className="size-3" />{showName ? request.name : 'Name shared with responders'}
            </span>
            <span>{timeAgo(request.createdAt)}</span>
          </p>
        </div>
        {request.status === 'resolved' ? <SeverityBadge severity="normal" label="Resolved" /> : <SeverityBadge severity={urgency.severity} label={urgency.label} />}
      </div>
      <p className="mt-2 text-sm text-fg-2">{request.description}</p>
      <NgoSupport ngos={support} service={request.category} compact className="mt-3" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <StatusSteps status={request.status} />
          {request.assignee && <p className="text-2xs text-fg-3">Handled by {request.assignee}</p>}
        </div>
        {next && permission.allowed && (
          <Button size="sm" variant={next.variant} onClick={advance} disabled={busy}>
            {busy && <Loader2 className="animate-spin" />} {next.label}
          </Button>
        )}
        {next && !permission.allowed && permission.reason && (
          <p className="flex items-center gap-1.5 text-2xs text-fg-3">
            <Lock className="size-3" aria-hidden /> {permission.reason}
          </p>
        )}
      </div>
    </li>
  );
}
