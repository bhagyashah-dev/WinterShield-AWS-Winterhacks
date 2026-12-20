/**
 * Indian National AQI bands (CPCB). Health text is general guidance,
 * not medical advice.
 */
export const AQI_BANDS = [
  { id: 'good', label: 'Good', min: 0, max: 50, color: '#34D399', severity: 'normal' },
  { id: 'satisfactory', label: 'Satisfactory', min: 51, max: 100, color: '#2DD4BF', severity: 'normal' },
  { id: 'moderate', label: 'Moderate', min: 101, max: 200, color: '#FBBF24', severity: 'advisory' },
  { id: 'poor', label: 'Poor', min: 201, max: 300, color: '#FB923C', severity: 'warning' },
  { id: 'very-poor', label: 'Very poor', min: 301, max: 400, color: '#F87171', severity: 'critical' },
  { id: 'severe', label: 'Severe', min: 401, max: 500, color: '#DC2626', severity: 'critical' },
];

export function aqiBand(aqi) {
  return AQI_BANDS.find((b) => aqi <= b.max) ?? AQI_BANDS[AQI_BANDS.length - 1];
}

/** 24-hour national ambient standards, µg/m³ */
export const PM_STANDARD = { pm25: 60, pm10: 100 };

export const HEALTH_GUIDANCE = {
  good: {
    general: 'Air quality is fine for outdoor activity.',
    sensitive: 'No precautions needed.',
    outdoor: 'Normal outdoor activity.',
  },
  satisfactory: {
    general: 'Air quality is acceptable for most people.',
    sensitive: 'Unusually sensitive people may notice mild discomfort.',
    outdoor: 'Normal outdoor activity.',
  },
  moderate: {
    general: 'Prolonged exertion may cause breathing discomfort.',
    sensitive: 'People with asthma or heart disease should shorten long outdoor sessions.',
    outdoor: 'Prefer shorter outdoor workouts.',
  },
  poor: {
    general: 'Most people may feel breathing discomfort on prolonged exposure.',
    sensitive: 'Children, older adults and people with lung or heart conditions should stay indoors where possible.',
    outdoor: 'Move exercise indoors. Avoid busy roads at peak hours.',
  },
  'very-poor': {
    general: 'Respiratory illness is likely on prolonged exposure.',
    sensitive: 'Avoid outdoor exposure. Keep rescue medication at hand.',
    outdoor: 'Avoid outdoor exercise. Wear a well-fitted N95 mask if you must go out.',
  },
  severe: {
    general: 'Affects healthy people and seriously affects those with existing conditions.',
    sensitive: 'Stay indoors with windows closed. Seek medical help for breathing difficulty.',
    outdoor: 'Avoid all outdoor activity. Keep outdoor work to essential tasks only.',
  },
};

// CPCB breakpoints: [concentration low, high, index low, high], µg/m³.
const PM25_BREAKPOINTS = [[0, 30, 0, 50], [30, 60, 50, 100], [60, 90, 100, 200], [90, 120, 200, 300], [120, 250, 300, 400], [250, 380, 400, 500]];
const PM10_BREAKPOINTS = [[0, 50, 0, 50], [50, 100, 50, 100], [100, 250, 100, 200], [250, 350, 200, 300], [350, 430, 300, 400], [430, 510, 400, 500]];

function subIndex(value, table) {
  if (!Number.isFinite(value)) return null;
  const row = table.find(([, high]) => value <= high) ?? table[table.length - 1];
  const [cLow, cHigh, iLow, iHigh] = row;
  return Math.min(500, Math.round(iLow + ((Math.min(value, cHigh) - cLow) * (iHigh - iLow)) / (cHigh - cLow)));
}

/**
 * Indian National AQI from PM2.5 and PM10: the higher of the two sub-indices.
 * CPCB uses 24-hour averages; for current readings this is an estimate.
 */
export function indianAqi(pm25, pm10) {
  const values = [subIndex(pm25, PM25_BREAKPOINTS), subIndex(pm10, PM10_BREAKPOINTS)].filter((v) => v != null);
  return values.length ? Math.max(...values) : null;
}
