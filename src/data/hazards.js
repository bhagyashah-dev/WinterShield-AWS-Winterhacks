import { ago } from './time.js';

/**
 * Environmental hazard readings (fog, air, agriculture).
 * Shape mirrors the planned `Hazards` DynamoDB item:
 *   PK region, SK category#id, plus lat/lng for the map index.
 */
const SRC = {
  fogSensor: 'Demo roadside visibility sensor',
  aqStation: 'Demo air quality station',
  agriStation: 'Demo agro-met station',
};

const m = (label, value, unit = '') => ({ label, value, unit });

export const HAZARDS = [
  // ---------- Fog ----------
  { id: 'fz-01', category: 'fog', severity: 'critical', title: 'Dense fog, 30 m visibility', location: 'NH-44, Panipat toll', area: 'Panipat, Haryana', region: 'punjab', lat: 29.392, lng: 76.968, updatedAt: ago(6), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 30, 'm'), measurements: [m('Visibility', 30, 'm'), m('Temperature', 6.1, '°C'), m('Humidity', 98, '%'), m('Advised speed', '20', 'km/h')] },
  { id: 'fz-02', category: 'fog', severity: 'critical', title: 'Dense fog, 40 m visibility', location: 'Yamuna Expressway, Jewar', area: 'Gautam Buddh Nagar, UP', region: 'delhi', lat: 28.13, lng: 77.552, updatedAt: ago(9), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 40, 'm'), measurements: [m('Visibility', 40, 'm'), m('Temperature', 7.4, '°C'), m('Humidity', 97, '%'), m('Advised speed', '20', 'km/h')] },
  { id: 'fz-03', category: 'fog', severity: 'critical', title: 'Dense fog, 25 m visibility', location: 'Agra–Lucknow Expressway, Kannauj', area: 'Kannauj, UP', region: 'up', lat: 27.05, lng: 79.92, updatedAt: ago(14), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 25, 'm'), measurements: [m('Visibility', 25, 'm'), m('Temperature', 8.2, '°C'), m('Humidity', 99, '%'), m('Advised speed', '20', 'km/h')] },
  { id: 'fz-04', category: 'fog', severity: 'warning', title: 'Thick fog, 120 m visibility', location: 'Eastern Peripheral Expressway', area: 'Baghpat, UP', region: 'delhi', lat: 28.935, lng: 77.215, updatedAt: ago(11), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 120, 'm'), measurements: [m('Visibility', 120, 'm'), m('Temperature', 8.0, '°C'), m('Humidity', 95, '%'), m('Advised speed', '40', 'km/h')] },
  { id: 'fz-05', category: 'fog', severity: 'warning', title: 'Thick fog, 90 m visibility', location: 'NH-44, Ludhiana–Jalandhar', area: 'Ludhiana, Punjab', region: 'punjab', lat: 31.04, lng: 75.78, updatedAt: ago(18), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 90, 'm'), measurements: [m('Visibility', 90, 'm'), m('Temperature', 5.6, '°C'), m('Humidity', 96, '%'), m('Advised speed', '30', 'km/h')] },
  { id: 'fz-06', category: 'fog', severity: 'warning', title: 'Thick fog, 150 m visibility', location: 'NH-27, Gorakhpur bypass', area: 'Gorakhpur, UP', region: 'up', lat: 26.762, lng: 83.37, updatedAt: ago(22), verification: 'unverified', source: SRC.fogSensor,
    primary: m('Visibility', 150, 'm'), measurements: [m('Visibility', 150, 'm'), m('Temperature', 9.1, '°C'), m('Humidity', 94, '%'), m('Advised speed', '40', 'km/h')] },
  { id: 'fz-07', category: 'fog', severity: 'warning', title: 'Thick fog, 110 m visibility', location: 'Gandhi Setu approach', area: 'Patna, Bihar', region: 'bihar', lat: 25.622, lng: 85.2, updatedAt: ago(16), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 110, 'm'), measurements: [m('Visibility', 110, 'm'), m('Temperature', 10.2, '°C'), m('Humidity', 95, '%'), m('Advised speed', '40', 'km/h')] },
  { id: 'fz-08', category: 'fog', severity: 'warning', title: 'Thick fog, 180 m visibility', location: 'NH-27, Unnao', area: 'Unnao, UP', region: 'up', lat: 26.548, lng: 80.49, updatedAt: ago(27), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 180, 'm'), measurements: [m('Visibility', 180, 'm'), m('Temperature', 9.6, '°C'), m('Humidity', 93, '%'), m('Advised speed', '40', 'km/h')] },
  { id: 'fz-09', category: 'fog', severity: 'advisory', title: 'Moderate fog, 350 m visibility', location: 'DND Flyway', area: 'Noida, UP', region: 'delhi', lat: 28.575, lng: 77.292, updatedAt: ago(8), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 350, 'm'), measurements: [m('Visibility', 350, 'm'), m('Temperature', 10.4, '°C'), m('Humidity', 89, '%'), m('Advised speed', '50', 'km/h')] },
  { id: 'fz-10', category: 'fog', severity: 'advisory', title: 'Moderate fog, 300 m visibility', location: 'Delhi–Meerut Expressway', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.69, lng: 77.452, updatedAt: ago(13), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 300, 'm'), measurements: [m('Visibility', 300, 'm'), m('Temperature', 9.8, '°C'), m('Humidity', 90, '%'), m('Advised speed', '50', 'km/h')] },
  { id: 'fz-11', category: 'fog', severity: 'advisory', title: 'Moderate fog, 420 m visibility', location: 'Amritsar ring road', area: 'Amritsar, Punjab', region: 'punjab', lat: 31.655, lng: 74.86, updatedAt: ago(31), verification: 'verified', source: SRC.fogSensor,
    primary: m('Visibility', 420, 'm'), measurements: [m('Visibility', 420, 'm'), m('Temperature', 6.8, '°C'), m('Humidity', 88, '%'), m('Advised speed', '50', 'km/h')] },
  { id: 'fz-12', category: 'fog', severity: 'advisory', title: 'Moderate fog, 460 m visibility', location: 'NH-31, Begusarai', area: 'Begusarai, Bihar', region: 'bihar', lat: 25.42, lng: 86.13, updatedAt: ago(35), verification: 'unverified', source: SRC.fogSensor,
    primary: m('Visibility', 460, 'm'), measurements: [m('Visibility', 460, 'm'), m('Temperature', 11.2, '°C'), m('Humidity', 87, '%'), m('Advised speed', '50', 'km/h')] },

  // ---------- Air quality ----------
  { id: 'aq-01', category: 'air', severity: 'critical', title: 'Severe air quality, AQI 412', location: 'Anand Vihar', area: 'East Delhi', region: 'delhi', lat: 28.647, lng: 77.316, updatedAt: ago(12), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 412), measurements: [m('AQI', 412), m('PM2.5', 286, 'µg/m³'), m('PM10', 448, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-02', category: 'air', severity: 'critical', title: 'Very poor air quality, AQI 386', location: 'Loni', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.752, lng: 77.288, updatedAt: ago(12), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 386), measurements: [m('AQI', 386), m('PM2.5', 262, 'µg/m³'), m('PM10', 401, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-03', category: 'air', severity: 'critical', title: 'Very poor air quality, AQI 334', location: 'Sector 62', area: 'Noida, UP', region: 'delhi', lat: 28.624, lng: 77.357, updatedAt: ago(12), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 334), measurements: [m('AQI', 334), m('PM2.5', 214, 'µg/m³'), m('PM10', 352, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-04', category: 'air', severity: 'warning', title: 'Poor air quality, AQI 274', location: 'Sector 51', area: 'Gurugram, Haryana', region: 'delhi', lat: 28.43, lng: 77.07, updatedAt: ago(12), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 274), measurements: [m('AQI', 274), m('PM2.5', 168, 'µg/m³'), m('PM10', 302, 'µg/m³'), m('Main pollutant', 'PM10')] },
  { id: 'aq-05', category: 'air', severity: 'critical', title: 'Very poor air quality, AQI 352', location: 'Nehru Nagar', area: 'Kanpur, UP', region: 'up', lat: 26.47, lng: 80.33, updatedAt: ago(42), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 352), measurements: [m('AQI', 352), m('PM2.5', 229, 'µg/m³'), m('PM10', 371, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-06', category: 'air', severity: 'warning', title: 'Poor air quality, AQI 298', location: 'Talkatora', area: 'Lucknow, UP', region: 'up', lat: 26.834, lng: 80.892, updatedAt: ago(42), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 298), measurements: [m('AQI', 298), m('PM2.5', 187, 'µg/m³'), m('PM10', 310, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-07', category: 'air', severity: 'warning', title: 'Poor air quality, AQI 241', location: 'Ardhali Bazar', area: 'Varanasi, UP', region: 'up', lat: 25.35, lng: 82.98, updatedAt: ago(55), verification: 'unverified', source: SRC.aqStation,
    primary: m('AQI', 241), measurements: [m('AQI', 241), m('PM2.5', 142, 'µg/m³'), m('PM10', 266, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-08', category: 'air', severity: 'warning', title: 'Poor air quality, AQI 268', location: 'Samanpura', area: 'Patna, Bihar', region: 'bihar', lat: 25.6, lng: 85.1, updatedAt: ago(38), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 268), measurements: [m('AQI', 268), m('PM2.5', 161, 'µg/m³'), m('PM10', 288, 'µg/m³'), m('Main pollutant', 'PM2.5')] },
  { id: 'aq-09', category: 'air', severity: 'advisory', title: 'Moderate air quality, AQI 176', location: 'PAU campus', area: 'Ludhiana, Punjab', region: 'punjab', lat: 30.9, lng: 75.81, updatedAt: ago(48), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 176), measurements: [m('AQI', 176), m('PM2.5', 96, 'µg/m³'), m('PM10', 188, 'µg/m³'), m('Main pollutant', 'PM10')] },
  { id: 'aq-10', category: 'air', severity: 'advisory', title: 'Moderate air quality, AQI 162', location: 'Golden Temple area', area: 'Amritsar, Punjab', region: 'punjab', lat: 31.62, lng: 74.877, updatedAt: ago(51), verification: 'verified', source: SRC.aqStation,
    primary: m('AQI', 162), measurements: [m('AQI', 162), m('PM2.5', 88, 'µg/m³'), m('PM10', 171, 'µg/m³'), m('Main pollutant', 'PM10')] },

  // ---------- Agriculture ----------
  { id: 'ag-01', category: 'agri', severity: 'critical', title: 'Late-blight favourable conditions', location: 'Potato belt, Hapur', area: 'Hapur, UP', region: 'delhi', lat: 28.73, lng: 77.78, updatedAt: ago(64), verification: 'verified', source: SRC.agriStation,
    primary: m('Leaf wetness', 14, 'h'), measurements: [m('Crop', 'Potato'), m('Humidity', 96, '%'), m('Min temperature', 8.4, '°C'), m('Leaf wetness', 14, 'h')] },
  { id: 'ag-02', category: 'agri', severity: 'warning', title: 'Ground frost possible before dawn', location: 'Wheat belt, Karnal', area: 'Karnal, Haryana', region: 'punjab', lat: 29.69, lng: 76.92, updatedAt: ago(70), verification: 'verified', source: SRC.agriStation,
    primary: m('Min temperature', 2.1, '°C'), measurements: [m('Crop', 'Wheat'), m('Min temperature', 2.1, '°C'), m('Humidity', 93, '%'), m('Fog hours', 9, 'h')] },
  { id: 'ag-03', category: 'agri', severity: 'warning', title: 'Aphid-favourable cloudy spell', location: 'Mustard fields, Mathura', area: 'Mathura, UP', region: 'up', lat: 27.49, lng: 77.67, updatedAt: ago(90), verification: 'unverified', source: SRC.agriStation,
    primary: m('Overcast days', 4), measurements: [m('Crop', 'Mustard'), m('Mean temperature', 13.5, '°C'), m('Humidity', 88, '%'), m('Overcast days', 4)] },
  { id: 'ag-04', category: 'agri', severity: 'warning', title: 'Prolonged leaf wetness', location: 'Potato fields, Farrukhabad', area: 'Farrukhabad, UP', region: 'up', lat: 27.39, lng: 79.58, updatedAt: ago(75), verification: 'verified', source: SRC.agriStation,
    primary: m('Leaf wetness', 11, 'h'), measurements: [m('Crop', 'Potato'), m('Humidity', 94, '%'), m('Min temperature', 9.2, '°C'), m('Leaf wetness', 11, 'h')] },
  { id: 'ag-05', category: 'agri', severity: 'advisory', title: 'Low sunlight from persistent fog', location: 'Wheat fields, Bathinda', area: 'Bathinda, Punjab', region: 'punjab', lat: 30.21, lng: 74.95, updatedAt: ago(96), verification: 'verified', source: SRC.agriStation,
    primary: m('Sunshine', 2.5, 'h'), measurements: [m('Crop', 'Wheat'), m('Sunshine', 2.5, 'h'), m('Humidity', 90, '%'), m('Fog hours', 11, 'h')] },
  { id: 'ag-06', category: 'agri', severity: 'warning', title: 'Cold injury risk to nurseries', location: 'Vegetable farms, Barabanki', area: 'Barabanki, UP', region: 'up', lat: 26.93, lng: 81.19, updatedAt: ago(58), verification: 'verified', source: SRC.agriStation,
    primary: m('Min temperature', 3.4, '°C'), measurements: [m('Crop', 'Vegetables'), m('Min temperature', 3.4, '°C'), m('Humidity', 92, '%'), m('Wind', 3, 'km/h')] },
  { id: 'ag-07', category: 'agri', severity: 'advisory', title: 'Heavy dew on standing crops', location: 'Vegetable belt, Samastipur', area: 'Samastipur, Bihar', region: 'bihar', lat: 25.86, lng: 85.78, updatedAt: ago(82), verification: 'unverified', source: SRC.agriStation,
    primary: m('Dew point spread', 0.8, '°C'), measurements: [m('Crop', 'Vegetables'), m('Humidity', 95, '%'), m('Min temperature', 10.6, '°C'), m('Dew point spread', 0.8, '°C')] },
  { id: 'ag-08', category: 'agri', severity: 'normal', title: 'Conditions within normal range', location: 'Wheat fields, Sangrur', area: 'Sangrur, Punjab', region: 'punjab', lat: 30.25, lng: 75.84, updatedAt: ago(88), verification: 'verified', source: SRC.agriStation,
    primary: m('Min temperature', 5.2, '°C'), measurements: [m('Crop', 'Wheat'), m('Min temperature', 5.2, '°C'), m('Humidity', 84, '%'), m('Fog hours', 4, 'h')] },
];
