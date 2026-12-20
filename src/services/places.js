/**
 * Place search and naming, called straight from the browser.
 * Open-Meteo geocoding (GeoNames) covers every Indian city, town and most villages.
 */
import { PLACES } from '@/data/places';
import { regionFor } from '@/data/regions';

const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const REVERSE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';

function toPlace(result) {
  const area = [result.admin2, result.admin1].filter((v, i, a) => v && a.indexOf(v) === i).join(', ');
  return {
    id: `geo-${result.id}`,
    name: result.name,
    admin1: result.admin1 ?? null,
    admin2: result.admin2 ?? null,
    country: result.country ?? 'India',
    area: area || 'India',
    latitude: result.latitude,
    longitude: result.longitude,
    region: regionFor(result.latitude, result.longitude),
    population: result.population ?? null,
  };
}

/** Search places in India. Returns up to `count` results, biggest first for equal matches. */
export async function searchPlaces(query, count = 12) {
  const name = query.trim();
  if (name.length < 2) return [];
  const params = new URLSearchParams({ name, count: String(count), language: 'en', format: 'json', countryCode: 'IN' });
  const response = await fetch(`${GEOCODING_URL}?${params}`);
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) throw new Error(data.reason ?? `Place search failed (${response.status})`);
  return (data.results ?? []).filter((r) => r.country_code === 'IN').map(toPlace);
}

/** Monitored roads and stations that match the query, for the report forms. */
export function searchKnownPlaces(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return PLACES.filter((p) => `${p.name} ${p.area}`.toLowerCase().includes(q)).map((p) => ({
    id: `known-${p.id}`,
    name: p.name,
    area: p.area,
    latitude: p.lat,
    longitude: p.lng,
    region: p.region,
    known: true,
  }));
}

/** A readable name for coordinates, such as "Connaught Place, New Delhi". */
export async function reverseGeocode(latitude, longitude) {
  try {
    const params = new URLSearchParams({ latitude: String(latitude), longitude: String(longitude), localityLanguage: 'en' });
    const response = await fetch(`${REVERSE_URL}?${params}`);
    if (!response.ok) throw new Error();
    const data = await response.json();
    const name = data.locality || data.city || data.principalSubdivision;
    const area = [data.city !== name ? data.city : null, data.principalSubdivision].filter(Boolean).join(', ');
    if (name) return { name, area: area || 'India' };
  } catch {
    // fall through to coordinates
  }
  return { name: `${latitude.toFixed(3)}, ${longitude.toFixed(3)}`, area: 'Your location' };
}
