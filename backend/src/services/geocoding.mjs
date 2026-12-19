const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export async function searchPlaces(query, count = 8) {
  const search = String(query ?? '').trim();
  if (search.length < 2) throw new Error('Enter at least two characters');

  const params = new URLSearchParams({
    name: search,
    count: String(Math.min(10, Math.max(1, count))),
    language: 'en',
    format: 'json',
  });
  const response = await fetch(`${GEOCODING_URL}?${params}`, {
    headers: { accept: 'application/json' },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data.error) {
    throw new Error(data.reason ?? `Place search failed (${response.status})`);
  }

  return (data.results ?? []).map((place) => ({
    id: `place-${place.id ?? `${place.latitude}-${place.longitude}`}`,
    name: place.name,
    admin1: place.admin1 ?? null,
    admin2: place.admin2 ?? null,
    country: place.country ?? null,
    countryCode: place.country_code ?? null,
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone ?? null,
    population: place.population ?? null,
  }));
}
