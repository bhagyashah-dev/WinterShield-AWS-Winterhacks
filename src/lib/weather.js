import { round } from './utils';

/** Dew point (°C) using the Magnus approximation. */
export function dewPoint(tempC, rh) {
  const a = 17.62;
  const b = 243.12;
  const g = Math.log(rh / 100) + (a * tempC) / (b + tempC);
  return round((b * g) / (a - g), 1);
}

/** Road visibility classes used across FogSOS. */
export function fogClass(visibilityM) {
  if (visibilityM < 50) return { label: 'Dense fog', severity: 'critical', speed: '20 km/h or less' };
  if (visibilityM < 200) return { label: 'Thick fog', severity: 'warning', speed: '30–40 km/h' };
  if (visibilityM < 500) return { label: 'Moderate fog', severity: 'advisory', speed: '50 km/h' };
  if (visibilityM < 1000) return { label: 'Mist', severity: 'normal', speed: 'Posted limit, lights on' };
  return { label: 'Clear', severity: 'normal', speed: 'Posted limit' };
}

export const FOG_INTENSITY = [
  { id: 'dense', label: 'Dense', hint: 'Under 50 m', severity: 'critical', visibility: 40 },
  { id: 'thick', label: 'Thick', hint: '50–200 m', severity: 'warning', visibility: 120 },
  { id: 'moderate', label: 'Moderate', hint: '200–500 m', severity: 'advisory', visibility: 350 },
  { id: 'light', label: 'Light', hint: 'Over 500 m', severity: 'normal', visibility: 700 },
];

export function dewCondition(spread) {
  if (spread <= 1) return { label: 'Saturated', detail: 'Fog and heavy dew likely', severity: 'warning' };
  if (spread <= 3) return { label: 'Dew forming', detail: 'Leaves likely to stay wet', severity: 'advisory' };
  return { label: 'Dry', detail: 'Low chance of dew', severity: 'normal' };
}
