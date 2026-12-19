function insideBounds(lat, lng, bounds) {
  return lat >= bounds.south && lat <= bounds.north && lng >= bounds.west && lng <= bounds.east;
}

export function alertsForBounds(alerts, mapItems, bounds, placeName = '') {
  if (!bounds) return [];
  const itemById = new Map(mapItems.map((item) => [item.id, item]));
  const name = placeName.trim().toLowerCase();

  return alerts.filter((alert) => {
    const item = itemById.get(alert.hazardId);
    if (item && Number.isFinite(item.lat) && Number.isFinite(item.lng)) {
      return insideBounds(item.lat, item.lng, bounds);
    }
    if (!name) return false;
    const searchable = `${alert.title} ${alert.location} ${alert.description}`.toLowerCase();
    return searchable.includes(name);
  });
}
