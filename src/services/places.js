const API_URL = (import.meta.env.VITE_WEATHER_API_URL ?? 'http://localhost:3001').replace(/\/$/, '');

export async function searchPlaces(query) {
  const response = await fetch(`${API_URL}/places?q=${encodeURIComponent(query.trim())}`);
  const data = await response.json().catch(() => []);
  if (!response.ok) throw new Error(data.error ?? `Place search failed (${response.status})`);
  return data;
}
