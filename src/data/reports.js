import { ago } from './time.js';

/**
 * Community observations. Reports start unverified; three confirmations
 * from other users (or a sensor match) mark them verified.
 */
export const VERIFY_THRESHOLD = 3;

export const COMMUNITY_REPORTS = [
  { id: 'cr-01', category: 'fog', placeId: 'ring-road-ito', location: 'Ring Road, ITO', area: 'Central Delhi', region: 'delhi', lat: 28.628, lng: 77.248, intensity: 'thick', visibility: 100, description: 'Could barely see the vehicle ahead near the flyover. Traffic moving slowly.', reporter: 'Aman K.', createdAt: ago(7), verification: 'verified', confirmations: 4 },
  { id: 'cr-02', category: 'fog', placeId: 'nh44-karnal', location: 'NH-44, Karnal bypass', area: 'Karnal, Haryana', region: 'punjab', lat: 29.712, lng: 76.995, intensity: 'dense', visibility: 30, description: 'Trucks parked on the shoulder with hazard lights. Very dangerous stretch.', reporter: 'Gurpreet S.', createdAt: ago(15), verification: 'verified', confirmations: 6 },
  { id: 'cr-03', category: 'fog', placeId: 'nh27-unnao', location: 'NH-27, Unnao', area: 'Unnao, UP', region: 'up', lat: 26.56, lng: 80.47, intensity: 'thick', visibility: 150, description: 'Fog thicker near the river crossing.', reporter: 'Shalini T.', createdAt: ago(24), verification: 'unverified', confirmations: 1 },
  { id: 'cr-04', category: 'air', placeId: 'vijay-nagar', location: 'Vijay Nagar', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.651, lng: 77.418, intensity: null, visibility: null, description: 'Garbage burning near the market. Strong smoke smell.', reporter: 'Rohit M.', createdAt: ago(31), verification: 'unverified', confirmations: 2 },
  { id: 'cr-05', category: 'agri', placeId: null, location: 'Wheat fields, Karnal', area: 'Karnal, Haryana', region: 'punjab', lat: 29.66, lng: 76.88, intensity: null, visibility: null, description: 'White frost layer on fields at 6 am.', reporter: 'Harjeet K.', createdAt: ago(52), verification: 'verified', confirmations: 3 },
  { id: 'cr-06', category: 'fog', placeId: 'gandhi-setu', location: 'Gandhi Setu approach', area: 'Patna, Bihar', region: 'bihar', lat: 25.63, lng: 85.19, intensity: 'moderate', visibility: 300, description: 'Fog lifting slowly, still patchy on the bridge.', reporter: 'Ravi P.', createdAt: ago(44), verification: 'unverified', confirmations: 0 },
  { id: 'cr-07', category: 'fog', placeId: 'epe-baghpat', location: 'Eastern Peripheral Expressway', area: 'Baghpat, UP', region: 'delhi', lat: 28.95, lng: 77.2, intensity: 'dense', visibility: 40, description: 'Near-zero visibility after the Baghpat exit.', reporter: 'Neha G.', createdAt: ago(63), verification: 'verified', confirmations: 5 },
];
