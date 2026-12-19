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
