import { LayoutGrid, CloudFog, Sprout, Wind, LifeBuoy, Bell, Settings } from 'lucide-react';

export const NAV_MAIN = [
  { to: '/', label: 'Overview', icon: LayoutGrid, end: true },
  { to: '/fogsos', label: 'FogSOS', icon: CloudFog },
  { to: '/agrifog', label: 'AgriFog', icon: Sprout },
  { to: '/airguard', label: 'AirGuard', icon: Wind },
  { to: '/coldsos', label: 'ColdSOS', icon: LifeBuoy },
];

export const NAV_SYSTEM = [
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const PAGE_TITLES = {
  '/': 'Overview',
  '/fogsos': 'FogSOS',
  '/agrifog': 'AgriFog',
  '/airguard': 'AirGuard',
  '/coldsos': 'ColdSOS',
  '/alerts': 'Alerts',
  '/settings': 'Settings',
};
