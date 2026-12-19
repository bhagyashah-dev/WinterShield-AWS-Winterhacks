import { OctagonAlert, TriangleAlert, Info, CircleCheck } from 'lucide-react';

/**
 * One severity scale for every module. Colour is never the only cue:
 * each level also carries its own icon and label.
 */
export const SEVERITY_META = {
  critical: {
    label: 'Critical',
    rank: 3,
    color: '#F87171',
    icon: OctagonAlert,
    text: 'text-critical',
    dot: 'bg-critical',
    badge: 'bg-critical/12 text-critical ring-critical/25',
  },
  warning: {
    label: 'Warning',
    rank: 2,
    color: '#FBBF24',
    icon: TriangleAlert,
    text: 'text-warning',
    dot: 'bg-warning',
    badge: 'bg-warning/12 text-warning ring-warning/25',
  },
  advisory: {
    label: 'Advisory',
    rank: 1,
    color: '#38BDF8',
    icon: Info,
    text: 'text-primary',
    dot: 'bg-primary',
    badge: 'bg-primary/12 text-primary ring-primary/25',
  },
  normal: {
    label: 'Normal',
    rank: 0,
    color: '#34D399',
    icon: CircleCheck,
    text: 'text-success',
    dot: 'bg-success',
    badge: 'bg-success/12 text-success ring-success/25',
  },
};

export const SEVERITY_ORDER = ['critical', 'warning', 'advisory', 'normal'];

export const severityRank = (s) => SEVERITY_META[s]?.rank ?? 0;
export const bySeverityDesc = (a, b) => severityRank(b.severity) - severityRank(a.severity);

export function worstSeverity(items) {
  return items.reduce(
    (worst, item) => (severityRank(item.severity) > severityRank(worst) ? item.severity : worst),
    'normal',
  );
}

export function countBySeverity(items) {
  const counts = { critical: 0, warning: 0, advisory: 0, normal: 0 };
  items.forEach((i) => {
    counts[i.severity] = (counts[i.severity] ?? 0) + 1;
  });
  return counts;
}
