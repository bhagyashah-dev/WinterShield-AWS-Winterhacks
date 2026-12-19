/** Named points used by report and request forms. */
export const PLACES = [
  { id: 'nh44-panipat', name: 'NH-44, Panipat toll', area: 'Panipat, Haryana', region: 'punjab', lat: 29.392, lng: 76.968, road: true },
  { id: 'nh44-karnal', name: 'NH-44, Karnal bypass', area: 'Karnal, Haryana', region: 'punjab', lat: 29.712, lng: 76.995, road: true },
  { id: 'nh44-ludhiana', name: 'NH-44, Ludhiana–Jalandhar', area: 'Ludhiana, Punjab', region: 'punjab', lat: 31.04, lng: 75.78, road: true },
  { id: 'amritsar-ring', name: 'Amritsar ring road', area: 'Amritsar, Punjab', region: 'punjab', lat: 31.655, lng: 74.86, road: true },
  { id: 'yamuna-jewar', name: 'Yamuna Expressway, Jewar', area: 'Gautam Buddh Nagar, UP', region: 'delhi', lat: 28.13, lng: 77.552, road: true },
  { id: 'epe-baghpat', name: 'Eastern Peripheral Expressway', area: 'Baghpat, UP', region: 'delhi', lat: 28.935, lng: 77.215, road: true },
  { id: 'dnd-noida', name: 'DND Flyway', area: 'Noida, UP', region: 'delhi', lat: 28.575, lng: 77.292, road: true },
  { id: 'dme-ghaziabad', name: 'Delhi–Meerut Expressway', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.69, lng: 77.452, road: true },
  { id: 'ring-road-ito', name: 'Ring Road, ITO', area: 'Central Delhi', region: 'delhi', lat: 28.628, lng: 77.248, road: true },
  { id: 'kashmere-gate', name: 'Kashmere Gate ISBT', area: 'North Delhi', region: 'delhi', lat: 28.667, lng: 77.228 },
  { id: 'nizamuddin', name: 'Hazrat Nizamuddin station', area: 'South Delhi', region: 'delhi', lat: 28.589, lng: 77.253 },
  { id: 'vijay-nagar', name: 'Vijay Nagar', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.651, lng: 77.418 },
  { id: 'ludhiana-bus', name: 'Ludhiana bus stand', area: 'Ludhiana, Punjab', region: 'punjab', lat: 30.903, lng: 75.852 },
  { id: 'agra-lko-kannauj', name: 'Agra–Lucknow Expressway, Kannauj', area: 'Kannauj, UP', region: 'up', lat: 27.05, lng: 79.92, road: true },
  { id: 'nh27-unnao', name: 'NH-27, Unnao', area: 'Unnao, UP', region: 'up', lat: 26.548, lng: 80.49, road: true },
  { id: 'nh27-gorakhpur', name: 'NH-27, Gorakhpur bypass', area: 'Gorakhpur, UP', region: 'up', lat: 26.762, lng: 83.37, road: true },
  { id: 'charbagh', name: 'Charbagh station', area: 'Lucknow, UP', region: 'up', lat: 26.832, lng: 80.922 },
  { id: 'kanpur-central', name: 'Kanpur Central', area: 'Kanpur, UP', region: 'up', lat: 26.454, lng: 80.351 },
  { id: 'dashashwamedh', name: 'Dashashwamedh Ghat', area: 'Varanasi, UP', region: 'up', lat: 25.307, lng: 83.01 },
  { id: 'gandhi-setu', name: 'Gandhi Setu approach', area: 'Patna, Bihar', region: 'bihar', lat: 25.622, lng: 85.2, road: true },
  { id: 'patna-jn', name: 'Patna Junction', area: 'Patna, Bihar', region: 'bihar', lat: 25.603, lng: 85.137 },
  { id: 'nh31-begusarai', name: 'NH-31, Begusarai', area: 'Begusarai, Bihar', region: 'bihar', lat: 25.42, lng: 86.13, road: true },
];

export const getPlace = (id) => PLACES.find((p) => p.id === id);
