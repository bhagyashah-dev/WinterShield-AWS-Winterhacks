const DEGREE_TO_KM = 111;

export function buildBounds(latitude, longitude, radiusKm = 25) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  const radius = Number(radiusKm);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || !Number.isFinite(radius) || radius <= 0) {
    throw new Error('Invalid location or radius');
  }

  const latDelta = radius / DEGREE_TO_KM;
  const lngDelta = radius / (DEGREE_TO_KM * Math.cos((lat * Math.PI) / 180));
  return {
    south: Number((lat - latDelta).toFixed(5)),
    west: Number((lng - lngDelta).toFixed(5)),
    north: Number((lat + latDelta).toFixed(5)),
    east: Number((lng + lngDelta).toFixed(5)),
  };
}

export function formatBounds(bounds) {
  return [bounds.south, bounds.west, bounds.north, bounds.east].join(',');
}
