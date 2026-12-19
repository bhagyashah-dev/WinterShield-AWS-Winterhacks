export function distanceKm(lat1, lng1, lat2, lng2) {
  const radius = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos((lat1 * Math.PI) / 180)
    * Math.cos((lat2 * Math.PI) / 180)
    * Math.sin(dLng / 2) ** 2;
  return 2 * radius * Math.asin(Math.sqrt(a));
}

export function nearestNgos(ngos, location, { service, limit = 3 } = {}) {
  if (!location || !Number.isFinite(location.lat) || !Number.isFinite(location.lng)) return [];
  const candidates = service ? ngos.filter((ngo) => ngo.services?.includes(service)) : ngos;
  const matches = candidates
    .map((ngo) => ({ ...ngo, distance: distanceKm(location.lat, location.lng, ngo.lat, ngo.lng) }))
    .sort((a, b) => a.distance - b.distance);
  return matches.slice(0, limit);
}

export function ngosForAlert(alert, requests, ngos, limit = 3) {
  if (alert?.category !== 'emergency') return [];
  const request = requests.find((item) => item.id === alert.hazardId);
  if (!request) return [];
  return nearestNgos(ngos, { lat: request.lat, lng: request.lng }, { service: request.category, limit });
}
