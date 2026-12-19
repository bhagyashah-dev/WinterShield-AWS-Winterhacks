import { ago } from './time.js';

export const ASSISTANCE_CATEGORIES = [
  { id: 'blankets', label: 'Blankets' },
  { id: 'clothes', label: 'Warm clothes' },
  { id: 'food', label: 'Food' },
  { id: 'shelter', label: 'Shelter' },
];

export const URGENCY = [
  { id: 'critical', label: 'Urgent', hint: 'Needed within the hour', severity: 'critical' },
  { id: 'high', label: 'High', hint: 'Needed tonight', severity: 'warning' },
  { id: 'moderate', label: 'Moderate', hint: 'Needed within 24 hours', severity: 'advisory' },
];

/** Request lifecycle, in order. */
export const REQUEST_STATUS = [
  { id: 'open', label: 'Open' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'in_progress', label: 'In progress' },
  { id: 'resolved', label: 'Resolved' },
];

const req = (r) => ({
  history: [{ status: 'open', at: r.createdAt }],
  assignee: null,
  ...r,
});

export const REQUESTS = [
  req({ id: 'cs-01', name: 'Mohan Lal', category: 'blankets', people: 18, urgency: 'critical', status: 'open', placeId: 'kashmere-gate', location: 'Kashmere Gate ISBT', area: 'North Delhi', region: 'delhi', lat: 28.667, lng: 77.228, description: 'Group sleeping near the bus terminal. Several elderly people.', createdAt: ago(19) }),
  req({ id: 'cs-02', name: 'Farida Begum', category: 'food', people: 12, urgency: 'high', status: 'accepted', placeId: 'nizamuddin', location: 'Hazrat Nizamuddin station', area: 'South Delhi', region: 'delhi', lat: 28.589, lng: 77.253, description: 'Families waiting outside gate 2 since evening.', createdAt: ago(48), assignee: 'Priya (volunteer)',
    history: [{ status: 'open', at: ago(48) }, { status: 'accepted', at: ago(30) }] }),
  req({ id: 'cs-03', name: 'Sunil Yadav', category: 'shelter', people: 9, urgency: 'critical', status: 'open', placeId: 'charbagh', location: 'Charbagh station', area: 'Lucknow, UP', region: 'up', lat: 26.832, lng: 80.922, description: 'Family with two infants, no shelter for tonight.', createdAt: ago(34) }),
  req({ id: 'cs-04', name: 'Rekha Devi', category: 'clothes', people: 6, urgency: 'high', status: 'in_progress', placeId: 'patna-jn', location: 'Patna Junction', area: 'Patna, Bihar', region: 'bihar', lat: 25.603, lng: 85.137, description: 'Children without sweaters or socks.', createdAt: ago(95), assignee: 'Bihar Sahyog Kendra',
    history: [{ status: 'open', at: ago(95) }, { status: 'accepted', at: ago(70) }, { status: 'in_progress', at: ago(40) }] }),
  req({ id: 'cs-05', name: 'Jaspal Singh', category: 'food', people: 4, urgency: 'moderate', status: 'open', placeId: 'ludhiana-bus', location: 'Ludhiana bus stand', area: 'Ludhiana, Punjab', region: 'punjab', lat: 30.903, lng: 75.852, description: 'Stranded travellers after cancelled buses.', createdAt: ago(57) }),
  req({ id: 'cs-06', name: 'Ramesh Kumar', category: 'blankets', people: 10, urgency: 'high', status: 'open', placeId: 'kanpur-central', location: 'Kanpur Central', area: 'Kanpur, UP', region: 'up', lat: 26.454, lng: 80.351, description: 'Workers sleeping on the platform overpass.', createdAt: ago(66) }),
  req({ id: 'cs-07', name: 'Anita Sharma', category: 'clothes', people: 5, urgency: 'moderate', status: 'in_progress', placeId: 'vijay-nagar', location: 'Vijay Nagar', area: 'Ghaziabad, UP', region: 'delhi', lat: 28.651, lng: 77.418, description: 'Construction workers’ families need warm clothes.', createdAt: ago(130), assignee: 'Sardi Seva Collective',
    history: [{ status: 'open', at: ago(130) }, { status: 'accepted', at: ago(110) }, { status: 'in_progress', at: ago(80) }] }),
  req({ id: 'cs-08', name: 'Gopal Mishra', category: 'blankets', people: 14, urgency: 'high', status: 'open', placeId: 'dashashwamedh', location: 'Dashashwamedh Ghat', area: 'Varanasi, UP', region: 'up', lat: 25.307, lng: 83.01, description: 'Pilgrims sleeping on the ghat steps.', createdAt: ago(41) }),
  req({ id: 'cs-09', name: 'Kavita Rao', category: 'shelter', people: 3, urgency: 'moderate', status: 'resolved', placeId: 'nizamuddin', location: 'Hazrat Nizamuddin station', area: 'South Delhi', region: 'delhi', lat: 28.586, lng: 77.257, description: 'Mother and two children.', createdAt: ago(300), assignee: 'Ujala Night Shelter Trust',
    history: [{ status: 'open', at: ago(300) }, { status: 'accepted', at: ago(280) }, { status: 'in_progress', at: ago(250) }, { status: 'resolved', at: ago(200) }] }),
  req({ id: 'cs-10', name: 'Iqbal Ahmed', category: 'food', people: 8, urgency: 'high', status: 'resolved', placeId: 'charbagh', location: 'Charbagh station', area: 'Lucknow, UP', region: 'up', lat: 26.829, lng: 80.926, description: 'Hot meals for night-shift porters.', createdAt: ago(420), assignee: 'Raahat Food Bank',
    history: [{ status: 'open', at: ago(420) }, { status: 'accepted', at: ago(400) }, { status: 'in_progress', at: ago(380) }, { status: 'resolved', at: ago(340) }] }),
];

/** Fictional partner organisations for the demo. */
export const NGOS = [
  { id: 'ngo-1', name: 'Ujala Night Shelter Trust', region: 'delhi', area: 'Old Delhi', lat: 28.655, lng: 77.235, services: ['shelter', 'blankets'], capacity: 40, available: 6, open24h: true },
  { id: 'ngo-2', name: 'Sardi Seva Collective', region: 'delhi', area: 'Ghaziabad', lat: 28.664, lng: 77.44, services: ['clothes', 'blankets'], capacity: 0, available: 0, open24h: false },
  { id: 'ngo-3', name: 'Raahat Food Bank', region: 'up', area: 'Lucknow', lat: 26.846, lng: 80.946, services: ['food'], capacity: 0, available: 0, open24h: true },
  { id: 'ngo-4', name: 'Ganga Relief Network', region: 'up', area: 'Varanasi', lat: 25.318, lng: 82.99, services: ['blankets', 'food', 'shelter'], capacity: 60, available: 14, open24h: true },
  { id: 'ngo-5', name: 'Punjab Warm Hands Foundation', region: 'punjab', area: 'Ludhiana', lat: 30.89, lng: 75.86, services: ['clothes', 'blankets', 'food'], capacity: 25, available: 9, open24h: false },
  { id: 'ngo-6', name: 'Bihar Sahyog Kendra', region: 'bihar', area: 'Patna', lat: 25.61, lng: 85.14, services: ['shelter', 'clothes', 'food'], capacity: 35, available: 4, open24h: true },
  { id: 'ngo-7', name: 'Yamuna Aashray Kendra', region: 'delhi', area: 'Mayur Vihar', lat: 28.604, lng: 77.29, services: ['shelter', 'food'], capacity: 50, available: 0, open24h: true },
];

/** Volunteers currently available, per region. */
export const VOLUNTEERS = { delhi: 42, punjab: 17, up: 31, bihar: 12 };
