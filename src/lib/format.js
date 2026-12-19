const rtf = new Intl.RelativeTimeFormat('en-IN', { numeric: 'auto', style: 'short' });
const timeFmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false });
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short' });
const dateTimeFmt = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});
const numFmt = new Intl.NumberFormat('en-IN');

export function timeAgo(iso, now = Date.now()) {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (abs < 45) return 'just now';
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute');
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour');
  return rtf.format(Math.round(diff / 86400), 'day');
}

export const formatTime = (iso) => timeFmt.format(new Date(iso));
export const formatDate = (iso) => dateFmt.format(new Date(iso));
export const formatDateTime = (iso) => dateTimeFmt.format(new Date(iso));
export const formatNumber = (n) => numFmt.format(n);

export function formatVisibility(m) {
  if (m >= 1000) return { value: (m / 1000).toFixed(1), unit: 'km' };
  return { value: String(Math.round(m)), unit: 'm' };
}
