import { getRegion } from './regions';
import { LOADED_AT } from './time.js';
import { clamp, round } from '@/lib/utils';
import { dewPoint } from '@/lib/weather';

function seeded(seedStr) {
  let h = 1779033703 ^ seedStr.length;
  for (let i = 0; i < seedStr.length; i++) {
    h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TAU = Math.PI * 2;
const hourLabel = (d) => `${String(d.getHours()).padStart(2, '0')}:00`;

/** Last 24 hourly observations for a region (demo generator). */
export function hourlySeries(regionId, hours = 24) {
  const { baseline: b } = getRegion(regionId);
  const rand = seeded(`h-${regionId}`);
  const end = new Date(LOADED_AT);
  end.setMinutes(0, 0, 0);
  const out = [];
  for (let i = hours - 1; i >= 0; i--) {
    const t = new Date(end.getTime() - i * 3_600_000);
    const hr = t.getHours();
    const warm = Math.cos(((hr - 14) / 24) * TAU); // +1 at 14:00, -1 at 02:00
    const temp = b.temp + warm * 4.2 + (rand() - 0.5) * 0.8;
    const humidity = clamp(b.humidity - warm * 9 + (rand() - 0.5) * 3, 45, 100);
    const aqi = b.aqi * (1 + 0.16 * Math.cos(((hr - 1) / 24) * TAU)) + (rand() - 0.5) * 18;
    const clearing = ((warm + 1) / 2) ** 1.6; // 0 at night, 1 in afternoon
    const visibility = clamp(b.visibility * (0.45 + clearing * 5) + (rand() - 0.5) * 30, 20, 4000);
    out.push({
      time: t.toISOString(),
      label: hourLabel(t),
      temp: round(temp, 1),
      humidity: Math.round(humidity),
      aqi: Math.round(aqi),
      visibility: Math.round(visibility / 10) * 10,
    });
  }
  return out;
}

/** Daily AQI for the last `days` days. */
export function dailyAqi(regionId, days = 30) {
  const { baseline: b } = getRegion(regionId);
  const rand = seeded(`d-${regionId}`);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(LOADED_AT - i * 86_400_000);
    const trend = 0.78 + 0.3 * ((days - i) / days); // worsening into winter
    const wave = Math.sin((i / 6) * TAU) * 0.12;
    const aqi = clamp(b.aqi * (trend + wave) + (rand() - 0.5) * 50, 60, 495);
    const pm25 = aqi * 0.66 + (rand() - 0.5) * 12;
    out.push({
      date: d.toISOString(),
      label: d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }),
      aqi: Math.round(aqi),
      pm25: Math.round(pm25),
      pm10: Math.round(aqi * 1.08),
    });
  }
  return out;
}

/** Daily agro-weather for the last 7 days. */
export function dailyWeather(regionId, days = 7) {
  const { baseline: b } = getRegion(regionId);
  const rand = seeded(`w-${regionId}`);
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(LOADED_AT - i * 86_400_000);
    const tMin = b.temp - 4.5 + (rand() - 0.5) * 3;
    const tMax = b.temp + 5.5 + (rand() - 0.5) * 3;
    const humidity = clamp(b.humidity + (rand() - 0.5) * 8, 60, 100);
    out.push({
      date: d.toISOString(),
      label: d.toLocaleDateString('en-IN', { weekday: 'short' }),
      tMin: round(tMin, 1),
      tMax: round(tMax, 1),
      humidity: Math.round(humidity),
      dewPoint: dewPoint(tMin + 1, humidity),
      fogHours: Math.round(clamp((humidity - 78) / 2 + rand() * 3, 0, 14)),
    });
  }
  return out;
}

/** Current conditions derived from the latest hourly observation. */
export function currentConditions(regionId) {
  const series = hourlySeries(regionId);
  const last = series[series.length - 1];
  const prev = series[series.length - 4];
  const { baseline: b } = getRegion(regionId);
  return {
    observedAt: new Date(LOADED_AT - 9 * 60_000).toISOString(),
    temp: last.temp,
    humidity: last.humidity,
    aqi: last.aqi,
    visibility: last.visibility,
    wind: b.wind,
    pm25: Math.round(last.aqi * 0.68),
    pm10: Math.round(last.aqi * 1.1),
    dewPoint: dewPoint(last.temp, last.humidity),
    delta: {
      temp: round(last.temp - prev.temp, 1),
      humidity: last.humidity - prev.humidity,
      aqi: last.aqi - prev.aqi,
      visibility: last.visibility - prev.visibility,
    },
  };
}
