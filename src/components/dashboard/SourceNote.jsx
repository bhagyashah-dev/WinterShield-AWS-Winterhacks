import { Clock } from 'lucide-react';
import { timeAgo } from '@/lib/format';

export function SourceNote({ source, at }) {
  const live = source?.includes('Open-Meteo');
  return (
    <p className="flex items-center gap-1.5 text-2xs text-fg-3">
      <Clock className="size-3" aria-hidden />
      {source}, updated {timeAgo(at)}. {live ? 'Live model data.' : 'Demo data.'}
    </p>
  );
}
