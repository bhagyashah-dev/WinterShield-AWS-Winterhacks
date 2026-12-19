import L from 'leaflet';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { CATEGORY_META } from '@/lib/categories';
import { SEVERITY_META } from '@/lib/severity';

const cache = new Map();

/** Round pins are sensor and community readings; square pins are people asking for help. */
export function hazardIcon(item, selected = false) {
  const key = `${item.category}|${item.severity}|${item.kind}|${item.muted}|${selected}`;
  if (cache.has(key)) return cache.get(key);
  const svg = renderToStaticMarkup(createElement(CATEGORY_META[item.category].icon, { strokeWidth: 2.25 }));
  const icon = L.divIcon({
    className: 'ws-pin-wrap',
    html: `<div class="ws-pin" style="--c:${SEVERITY_META[item.severity].color}" data-severity="${item.severity}" data-shape="${item.kind === 'request' ? 'square' : 'round'}" data-muted="${!!item.muted}" data-selected="${selected}">${svg}</div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 14],
    popupAnchor: [0, -16],
  });
  cache.set(key, icon);
  return icon;
}
