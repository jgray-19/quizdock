import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type { LatLon } from '@quiz-dock/contracts';
import { feature } from 'topojson-client';
import type { GeometryCollection, Topology } from 'topojson-specification';
import { cn } from '../lib/utils';

/** Country outlines only: no place names to give the answer away. */
const SEA = '#cfe3f0';
const LAND: L.PathOptions = { color: '#ffffff', weight: 1, fillColor: '#d9d4c7', fillOpacity: 1 };
const ATTRIBUTION = 'Natural Earth';
const WORLD: L.LatLngTuple = [25, 10];

const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const SEARCH_LIMIT = 6;
const COORDS = /^\s*(-?\d+(?:\.\d+)?)\s*[,;\s]\s*(-?\d+(?:\.\d+)?)\s*$/;

export interface Place extends LatLon {
  name: string;
}

/** `"lat, lon"` as typed, else up to {@link SEARCH_LIMIT} OpenStreetMap matches for a place name. */
export async function findPlaces(query: string): Promise<Place[]> {
  const m = COORDS.exec(query);
  if (m) {
    const lat = Number(m[1]);
    const lon = Number(m[2]);
    return Math.abs(lat) <= 90 && Math.abs(lon) <= 180
      ? [{ lat, lon, name: `${lat}, ${lon}` }]
      : [];
  }
  const params = new URLSearchParams({ q: query, format: 'jsonv2', limit: String(SEARCH_LIMIT) });
  const res = await fetch(`${NOMINATIM}?${params}`, { headers: { Accept: 'application/json' } });
  if (!res.ok) return [];
  const hits = (await res.json()) as { lat: string; lon: string; display_name: string }[];
  return hits.map((h) => ({ lat: Number(h.lat), lon: Number(h.lon), name: h.display_name }));
}

const ANTARCTICA = '010';

/** Keep a ring continuous across ±180° (Russia, Fiji), else Leaflet draws a bar across the map. */
function unwrap(ring: number[][]): number[][] {
  let shift = 0;
  return ring.map((pt, i) => {
    if (i > 0) {
      const step = pt[0]! - ring[i - 1]![0]!;
      if (step > 180) shift -= 360;
      else if (step < -180) shift += 360;
    }
    return [pt[0]! + shift, pt[1]!];
  });
}

/** Country outlines without Antarctica, whose ring reaches the pole where Mercator diverges. */
function landShapes(t: Topology<{ countries: GeometryCollection }>): GeoJSON.Feature[] {
  return feature(t, t.objects.countries)
    .features.filter((f) => f.id !== ANTARCTICA)
    .map((f) => {
      const g = f.geometry;
      if (g.type === 'Polygon') g.coordinates = g.coordinates.map(unwrap);
      if (g.type === 'MultiPolygon') g.coordinates = g.coordinates.map((p) => p.map(unwrap));
      return f;
    });
}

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
    const m = L.map(box.current!, {
      worldCopyJump: true,
      zoomControl: true,
      maxZoom: 8,
    }).setView(WORLD, 1);
    m.attributionControl.addAttribution(ATTRIBUTION);
    let alive = true;
    void import('world-atlas/countries-50m.json').then(({ default: topo }) => {
      if (!alive) return;
      const t = topo as unknown as Topology<{ countries: GeometryCollection }>;
      L.geoJSON(landShapes(t), { style: LAND, interactive: false }).addTo(m).bringToBack();
    });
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
      alive = false;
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
    if (picked) {
      L.marker(at(picked), { icon: PIN_ICON, zIndexOffset: 500 }).addTo(g);
      // A searched target may be off screen; a tapped one never is.
      if (!map.current!.getBounds().contains(at(picked))) map.current!.setView(at(picked), 5);
    }
    if (target && pins.length > 0) {
      map.current!.fitBounds(L.latLngBounds([at(target), ...pins.map(at)]), {
        padding: [40, 40],
        maxZoom: 6,
      });
    } else if (target && !onPick) {
      map.current!.setView(at(target), 4);
    }
  }, [picked, target, pins, onPick]);

  return (
    <div
      ref={box}
      className={cn('isolate min-h-[12em] w-full rounded-lg', className)}
      style={{ background: SEA }}
    />
  );
}
