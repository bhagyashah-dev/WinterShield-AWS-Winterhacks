import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const sourcePath = process.env.NGO_GEOJSON ?? 'D:\\chrom_downloads\\export.geojson';
const outputPath = resolve('src/data/ngos.json');

function regionFor(lat, lng) {
  if (lat >= 28.3 && lat <= 28.95 && lng >= 76.8 && lng <= 77.7) return 'delhi';
  if (lat >= 29.5 && lat <= 32.3 && lng >= 74 && lng <= 77) return 'punjab';
  if (lat >= 24.5 && lat <= 30.4 && lng >= 77 && lng <= 84) return 'up';
  if (lat >= 24 && lat <= 27.5 && lng >= 83.3 && lng <= 88.5) return 'bihar';
  return 'all';
}

function servicesFor(properties) {
  const services = new Set();
  const facility = String(properties.social_facility ?? '').toLowerCase();
  const forWho = String(properties['social_facility:for'] ?? '').toLowerCase();

  if (facility === 'food_bank' || facility === 'soup_kitchen') {
    services.add('food');
  }
  if (properties.amenity === 'shelter') {
    services.add('shelter');
    services.add('blankets');
  }
  if (['nursing_home', 'group_home', 'assisted_living', 'hospice', 'hostel', 'child', 'childrens_centre'].includes(facility)
    || forWho.includes('senior') || forWho.includes('aged')) {
    services.add('shelter');
    services.add('blankets');
    services.add('clothes');
  }
  if (forWho.includes('child') || forWho.includes('orphan')) {
    services.add('shelter');
    services.add('clothes');
    services.add('food');
  }
  if (forWho.includes('homeless') || forWho.includes('displaced')) {
    services.add('shelter');
    services.add('blankets');
    services.add('food');
  }
  if (!services.size) {
    services.add('shelter');
    services.add('blankets');
  }
  return [...services];
}

const raw = await readFile(sourcePath, 'utf8');
const collection = JSON.parse(raw);
const records = collection.features
  .filter((feature) => {
    const properties = feature.properties ?? {};
    const amenity = properties.amenity;
    const excludedFacility = ['atm', 'workshop', 'social_club', 'advice', 'community_centre', 'social_place', 'election_social_works_and_in_health_services'];
    const isSupportFacility = amenity === 'social_facility'
      ? !excludedFacility.includes(String(properties.social_facility ?? '').toLowerCase())
      : amenity === 'shelter' && properties.shelter_type !== 'public_transport' && properties.shelter_type !== 'picnic_shelter';
    return properties.name && isSupportFacility && feature.geometry?.type === 'Point';
  })
  .map((feature, index) => {
    const properties = feature.properties ?? {};
    const [lng, lat] = feature.geometry.coordinates;
    return {
      id: `osm-${String(feature.id ?? index).replace(/[^a-z0-9]+/gi, '-')}`,
      osmId: feature.id ?? null,
      name: properties.name,
      operator: properties.operator ?? null,
      amenity: properties.amenity,
      shelterType: properties.shelter_type ?? null,
      socialFacility: properties.social_facility ?? null,
      socialFacilityFor: properties['social_facility:for'] ?? null,
      region: regionFor(lat, lng),
      area: properties.addr_city ?? properties.addr_suburb ?? properties.addr_district ?? null,
      lat,
      lng,
      services: servicesFor(properties),
      capacity: 0,
      available: 0,
      open24h: false,
      source: 'OpenStreetMap',
    };
  });

await writeFile(outputPath, `${JSON.stringify(records, null, 2)}\n`);
console.log(`Imported ${records.length} NGO/support facilities to ${outputPath}`);
