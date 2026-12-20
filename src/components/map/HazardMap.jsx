import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker, Rectangle, useMap } from 'react-leaflet';
import { WifiOff } from 'lucide-react';
import { hazardIcon } from './markers';
import { HazardPopup } from './HazardPopup';
import { MapLegend } from './MapLegend';
import { Segmented } from '@/components/ui/form';
import { getRegion } from '@/data/regions';
import { CATEGORY_META, CATEGORY_ORDER } from '@/lib/categories';
import { severityRank } from '@/lib/severity';
import { isPointLocation, useAppState } from '@/state/AppState';
import { cn } from '@/lib/utils';

// OpenStreetMap standard tiles, darkened in CSS (.ws-tiles-osm) to match the interface.
// A second OSM mirror is tried if the first fails; after that the fallback notice shows.
const TILES = [
  {
    id: 'osm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    className: 'ws-tiles-osm',
  },
  {
    id: 'osm-fr',
    url: 'https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, OSM France',
    className: 'ws-tiles-osm',
  },
];

function ViewSync({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) map.setView(center, zoom);
    else map.flyTo(center, zoom, { duration: 0.6 });
  }, [map, center[0], center[1], zoom]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);
  return null;
}

function LiveArea({ area }) {
  const map = useMap();
  useEffect(() => {
    if (!area?.bounds) return;
    const { south, west, north, east } = area.bounds;
    map.fitBounds([[south, west], [north, east]], { padding: [24, 24], maxZoom: 12 });
  }, [map, area?.bounds]);

  if (!area?.bounds) return null;
  const { south, west, north, east } = area.bounds;
  return (
    <>
      <Rectangle
        bounds={[[south, west], [north, east]]}
        pathOptions={{ color: '#38BDF8', weight: 2, fillColor: '#38BDF8', fillOpacity: 0.06 }}
      />
      {(area.locations ?? []).map((location, index) => (
        <CircleMarker
          key={`${location.latitude}-${location.longitude}-${index}`}
          center={[location.latitude, location.longitude]}
          radius={6}
          pathOptions={{ color: '#38BDF8', weight: 2, fillColor: '#0F172A', fillOpacity: 0.9 }}
        >
          <Popup>
            <div className="min-w-40 text-xs">
              <strong>Live weather grid</strong>
              <p>{location.current?.temp ?? '—'} °C · {location.current?.humidity ?? '—'}% humidity</p>
              <p>{location.current?.visibility ?? '—'} m visibility · AQI {location.air?.aqi ?? '—'}</p>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </>
  );
}

/** The chosen place: a pulsing dot for live location, a pin-style dot for a searched place. */
function PlaceMarker({ location }) {
  const live = location.source === 'live';
  return (
    <>
      {live && Number.isFinite(location.accuracy) && location.accuracy < 5000 && (
        <Circle center={[location.latitude, location.longitude]} radius={location.accuracy} pathOptions={{ color: '#34D399', weight: 1, fillOpacity: 0.08 }} />
      )}
      <CircleMarker
        center={[location.latitude, location.longitude]}
        radius={8}
        pathOptions={{ color: '#0B1120', weight: 3, fillColor: live ? '#34D399' : '#38BDF8', fillOpacity: 1 }}
      >
        <Popup>
          <div className="min-w-40 text-xs">
            <strong>{live ? 'You are here' : location.name}</strong>
            <p>{live ? `${location.name}, ${location.area}` : location.area}</p>
          </div>
        </Popup>
      </CircleMarker>
    </>
  );
}

function FocusItem({ item, markers }) {
  const map = useMap();
  useEffect(() => {
    if (!item) return;
    map.flyTo([item.lat, item.lng], Math.max(map.getZoom(), 10), { duration: 0.5 });
    const t = setTimeout(() => markers.current[item.id]?.openPopup(), 550);
    return () => clearTimeout(t);
  }, [item, map, markers]);
  return null;
}

/**
 * Shared hazard map used by every module.
 * `layers` limits which categories can be shown; `defaultLayer` picks the initial filter.
 */
export function HazardMap({ layers = CATEGORY_ORDER, defaultLayer = 'all', className, focusId, title = 'Hazard map', items: itemsProp, legendOpen = false, liveArea }) {
  const { state, mapItems, inArea } = useAppState();
  const region = getRegion(state.region);
  const { location } = state;
  const pointMode = isPointLocation(location);
  // Region views show the whole region; a searched or live place shows its alert radius.
  const area = pointMode ? { bounds: location.bounds, locations: liveArea?.locations ?? [] } : null;
  const center = pointMode ? [location.latitude, location.longitude] : region.center;
  const zoom = pointMode ? 10 : region.zoom;
  const [layer, setLayer] = useState(defaultLayer);
  const [tileIndex, setTileIndex] = useState(0);
  const [tilesFailed, setTilesFailed] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const errors = useRef(0);
  const loaded = useRef(false);
  const markers = useRef({});

  const visibleRegion = useMemo(
    () => (itemsProp ?? mapItems).filter((i) => layers.includes(i.category) && inArea(i)),
    [itemsProp, mapItems, layers, inArea],
  );
  const shown = useMemo(
    () =>
      visibleRegion
        .filter((i) => layer === 'all' || i.category === layer)
        .sort((a, b) => severityRank(a.severity) - severityRank(b.severity)),
    [visibleRegion, layer],
  );
  const focusItem = useMemo(() => shown.find((i) => i.id === focusId) ?? null, [shown, focusId]);

  const options = [
    ...(layers.length > 1 ? [{ value: 'all', label: 'All layers', count: visibleRegion.length }] : []),
    ...layers.map((c) => ({
      value: c,
      label: CATEGORY_META[c].layerLabel,
      count: visibleRegion.filter((i) => i.category === c).length,
    })),
  ];

  const tile = TILES[tileIndex];
  const onTileError = () => {
    if (loaded.current) return;
    errors.current += 1;
    if (errors.current < 6) return;
    errors.current = 0;
    if (tileIndex < TILES.length - 1) setTileIndex((i) => i + 1);
    else setTilesFailed(true);
  };

  return (
    <div className={cn('flex h-full flex-col', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 pt-4 pb-3">
        <div>
          <h2 className="text-base font-medium">{title}</h2>
          <p className="text-xs text-fg-3">
            {pointMode ? `Within ${Number(state.settings.radius) || 25} km of ${location.name}` : region.name}, {shown.length} markers.
            {shown.length ? ' Select a marker for details.' : ''}
          </p>
        </div>
        {options.length > 1 && (
          <div className="-mx-1 max-w-full overflow-x-auto px-1">
            <Segmented label="Map layers" options={options} value={layer} onChange={setLayer} />
          </div>
        )}
      </div>

      <div className="relative min-h-[320px] flex-1 overflow-hidden rounded-b-xl border-t border-line">
        <MapContainer center={center} zoom={zoom} minZoom={4} maxZoom={16} zoomControl className="ws-map absolute inset-0 h-full w-full" attributionControl>
          <TileLayer
            key={tile.id}
            url={tile.url}
            attribution={tile.attribution}
            className={tile.className}
            subdomains="abc"
            eventHandlers={{ tileerror: onTileError, tileload: () => (loaded.current = true) }}
          />
          {area ? <LiveArea area={area} /> : <ViewSync center={center} zoom={zoom} />}
          {pointMode && <PlaceMarker location={location} />}
          <AutoResize />
          <FocusItem item={focusItem} markers={markers} />
          {shown.map((item) => (
            <Marker
              key={item.id}
              position={[item.lat, item.lng]}
              icon={hazardIcon(item, item.id === selectedId)}
              zIndexOffset={severityRank(item.severity) * 100}
              keyboard
              title={`${item.title}, ${item.location}`}
              ref={(m) => {
                if (m) markers.current[item.id] = m;
              }}
              eventHandlers={{
                popupopen: () => setSelectedId(item.id),
                popupclose: () => setSelectedId((s) => (s === item.id ? null : s)),
              }}
            >
              <Popup>
                <HazardPopup item={item} />
              </Popup>
            </Marker>
          ))}
        </MapContainer>

        <MapLegend defaultOpen={legendOpen && window.matchMedia('(min-width: 768px)').matches} />

        {tilesFailed && (
          <div className="absolute inset-x-3 top-3 z-[500] flex items-center gap-2 rounded-md border border-warning/30 bg-sidebar/95 px-3 py-2 text-xs text-fg-2">
            <WifiOff className="size-4 shrink-0 text-warning" />
            Map tiles could not load. Markers are still shown at their positions. Check your connection and reload.
          </div>
        )}
      </div>
    </div>
  );
}
