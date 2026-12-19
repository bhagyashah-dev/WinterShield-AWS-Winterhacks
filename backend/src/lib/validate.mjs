export const REGIONS = ['delhi', 'punjab', 'up', 'bihar'];
export const REPORT_CATEGORIES = ['fog', 'air', 'agri'];
export const FOG_INTENSITY = ['dense', 'thick', 'moderate', 'light'];
export const ASSISTANCE_CATEGORIES = ['blankets', 'clothes', 'food', 'shelter'];
export const URGENCY = ['critical', 'high', 'moderate'];
export const STATUS_FLOW = { open: 'accepted', accepted: 'in_progress', in_progress: 'resolved' };

const isText = (v, min = 1, max = 500) => typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const isCoord = (v, min, max) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;

/** Shared location checks. Returns an error message or null. */
export function checkLocation(b) {
  if (!isText(b.location, 2, 120)) return 'location is required';
  if (!REGIONS.includes(b.region)) return `region must be one of ${REGIONS.join(', ')}`;
  if (!isCoord(b.lat, 6, 38) || !isCoord(b.lng, 68, 98)) return 'lat and lng must be inside India';
  return null;
}

export function checkReport(b) {
  if (!REPORT_CATEGORIES.includes(b.category)) return `category must be one of ${REPORT_CATEGORIES.join(', ')}`;
  const loc = checkLocation(b);
  if (loc) return loc;
  if (!isText(b.description, 10, 500)) return 'description must be 10 to 500 characters';
  if (b.category === 'fog') {
    if (!FOG_INTENSITY.includes(b.intensity)) return `intensity must be one of ${FOG_INTENSITY.join(', ')}`;
    if (!Number.isInteger(b.visibility) || b.visibility < 5 || b.visibility > 2000) return 'visibility must be a whole number from 5 to 2000';
  }
  return null;
}

export function checkRequest(b) {
  if (!isText(b.name, 2, 80)) return 'name is required';
  if (!ASSISTANCE_CATEGORIES.includes(b.category)) return `category must be one of ${ASSISTANCE_CATEGORIES.join(', ')}`;
  if (!Number.isInteger(b.people) || b.people < 1 || b.people > 200) return 'people must be a whole number from 1 to 200';
  if (!URGENCY.includes(b.urgency)) return `urgency must be one of ${URGENCY.join(', ')}`;
  return checkLocation(b);
}
