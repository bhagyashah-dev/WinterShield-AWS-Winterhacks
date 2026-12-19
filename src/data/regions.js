/**
 * Monitoring regions. `baseline` drives the demo series generator;
 * when the backend lands these come from the Regions table instead.
 */
export const REGIONS = [
  {
    id: 'all',
    name: 'North India',
    description: 'All monitored regions',
    center: [27.7, 80.2],
    zoom: 6,
    baseline: { temp: 10.5, humidity: 87, aqi: 284, visibility: 260, wind: 4 },
  },
  {
    id: 'delhi',
    name: 'Delhi NCR',
    description: 'Delhi, Noida, Ghaziabad, Gurugram',
    center: [28.6, 77.3],
    zoom: 9,
    baseline: { temp: 10, humidity: 84, aqi: 338, visibility: 190, wind: 3 },
  },
  {
    id: 'punjab',
    name: 'Punjab and Haryana',
    description: 'Ludhiana, Amritsar, Karnal, Panipat',
    center: [30.35, 75.9],
    zoom: 7,
    baseline: { temp: 7.5, humidity: 91, aqi: 205, visibility: 130, wind: 5 },
  },
  {
    id: 'up',
    name: 'Uttar Pradesh',
    description: 'Lucknow, Kanpur, Agra, Varanasi',
    center: [26.9, 80.4],
    zoom: 7,
    baseline: { temp: 11, humidity: 88, aqi: 292, visibility: 230, wind: 4 },
  },
  {
    id: 'bihar',
    name: 'Bihar',
    description: 'Patna, Samastipur, Gaya',
    center: [25.7, 85.4],
    zoom: 8,
    baseline: { temp: 12, humidity: 86, aqi: 258, visibility: 340, wind: 4 },
  },
];

export const DEFAULT_REGION_ID = 'all';
export const getRegion = (id) => REGIONS.find((r) => r.id === id) ?? REGIONS[0];
export const inRegion = (item, regionId) => regionId === 'all' || item.region === regionId;
