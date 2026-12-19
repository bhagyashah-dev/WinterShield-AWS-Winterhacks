import { CloudFog, Wind, Sprout, LifeBuoy } from 'lucide-react';

/** Hazard categories double as map layers and alert filters. */
export const CATEGORY_META = {
  fog: {
    label: 'Fog',
    layerLabel: 'Fog',
    hazardLabel: 'Fog and visibility',
    module: 'FogSOS',
    path: '/fogsos',
    icon: CloudFog,
  },
  air: {
    label: 'Air quality',
    layerLabel: 'Air quality',
    hazardLabel: 'Air pollution',
    module: 'AirGuard',
    path: '/airguard',
    icon: Wind,
  },
  agri: {
    label: 'Agriculture',
    layerLabel: 'AgriFog',
    hazardLabel: 'Crop risk',
    module: 'AgriFog',
    path: '/agrifog',
    icon: Sprout,
  },
  emergency: {
    label: 'Emergency',
    layerLabel: 'ColdSOS',
    hazardLabel: 'Assistance request',
    module: 'ColdSOS',
    path: '/coldsos',
    icon: LifeBuoy,
  },
};

export const CATEGORY_ORDER = ['fog', 'air', 'agri', 'emergency'];
