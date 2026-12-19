import { Clock } from 'lucide-react';
import { timeAgo } from '@/lib/format';

export function SourceNote({ source, at }) {
  return (
    <p className="flex items-center gap-1.5 text-2xs text-fg-3">
      <Clock className="size-3" aria-hidden />
      {source}, updated {timeAgo(at)}. Demo data.
    </p>
  );
}
