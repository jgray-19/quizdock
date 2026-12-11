import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { LatLon } from '@quiz-dock/contracts';
import { cn } from '../lib/utils';

/** Tiles without place names: the map must not give the answer away. */
const TILES = 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager_nolabels/{z}/{x}/{y}{r}.png';
const ATTRIBUTION = '&copy; OpenStreetMap contributors &copy; CARTO';
const WORLD: L.LatLngTuple = [25, 10];

export interface MapPinMark extends LatLon {
  label?: string;
}

const dot = (color: string, size: number) =>
  L.divIcon({
    className: '',
    html: `<span style="display:block;width:${size}px;height:${size}px;border-radius:50%;background:${color};border:2px solid white;box-shadow:0 0 3px #0008"></span>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
const PIN_ICON = dot('#2563eb', 18);
const OTHER_ICON = dot('#f59e0b', 14);
const TARGET_ICON = dot('#16a34a', 22);

/**
 * A world map without labels. `onPick` makes it a picker (a tap moves `picked`);
 * `target` and `pins` draw the reveal, the map fitted to them.
 */
export function PinMap({
  picked,
  onPick,
  target,
  pins = [],
  className,
}: {
  picked?: LatLon | null;
  onPick?: (p: LatLon) => void;
  target?: LatLon | null;
  pins?: MapPinMark[];
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const pick = useRef(onPick);
  pick.current = onPick;

  useEffect(() => {
    const m = L.map(box.current!, { worldCopyJump: true, zoomControl: true }).setView(WORLD, 1);
    L.tileLayer(TILES, { attribution: ATTRIBUTION, subdomains: 'abcd', maxZoom: 18 }).addTo(m);
    m.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng.wrap();
      pick.current?.({ lat, lon: lng });
    });
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    // The box may get its size after the first paint (a dialog, a flex column).
    const resize = new ResizeObserver(() => m.invalidateSize());
    resize.observe(box.current!);
    return () => {
      resize.disconnect();
      m.remove();
    };
  }, []);

  useEffect(() => {
    const g = layer.current!;
    g.clearLayers();
    const at = (p: LatLon): L.LatLngTuple => [p.lat, p.lon];
    for (const p of pins) {
      const mk = L.marker(at(p), { icon: OTHER_ICON }).addTo(g);
      if (p.label) mk.bindTooltip(p.label, { permanent: pins.length <= 12, direction: 'top' });
    }
    if (target) {
      L.marker(at(target), { icon: TARGET_ICON, zIndexOffset: 1000 }).addTo(g);
      for (const p of pins) {
        L.polyline([at(p), at(target)], { color: '#f59e0b', weight: 1, dashArray: '4 4' }).addTo(g);
      }
    }
    if (picked) L.marker(at(picked), { icon: PIN_ICON, zIndexOffset: 500 }).addTo(g);
    if (target && pins.length > 0) {
      map.current!.fitBounds(L.latLngBounds([at(target), ...pins.map(at)]), {
        padding: [40, 40],
        maxZoom: 6,
      });
    } else if (target && !onPick) {
      map.current!.setView(at(target), 4);
    }
  }, [picked, target, pins, onPick]);

  return <div ref={box} className={cn('isolate min-h-[12em] w-full rounded-lg', className)} />;
}
