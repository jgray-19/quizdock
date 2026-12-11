/** A map pin question (`map_pin`): players drop a pin, points fall with the distance. */

export const EARTH_RADIUS_KM = 6371;
/** Distance at which a pin keeps 1/e of the points. */
export const MAP_PIN_SCALE_KM = 1500;

/** Distance from the target within which a pin still counts as correct. */
export const MAP_PIN_CORRECT_KM = 500;

export interface LatLon {
  lat: number;
  lon: number;
}

/** Great-circle distance (haversine), in km. */
export function distanceKm(a: LatLon, b: LatLon): number {
  const rad = Math.PI / 180;
  const p1 = a.lat * rad;
  const p2 = b.lat * rad;
  const dp = p2 - p1;
  const dl = (b.lon - a.lon) * rad;
  const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Share of the points a pin earns at this distance: `exp(-d / 1500 km)`. */
export function mapPinShare(km: number): number {
  return Math.exp(-km / MAP_PIN_SCALE_KM);
}

/** Whether a pin is close enough to the target to count as correct. */
export function mapPinCorrect(km: number): boolean {
  return km <= MAP_PIN_CORRECT_KM;
}

/** A pin as it is sent as an answer: `"lat,lon"`. */
export function formatPin(p: LatLon): string {
  return `${p.lat.toFixed(5)},${p.lon.toFixed(5)}`;
}

/** A pin read back from its answer text; null when it is not one. */
export function parsePin(text: unknown): LatLon | null {
  if (typeof text !== 'string') return null;
  const m = /^(-?\d{1,2}(?:\.\d{1,8})?),(-?\d{1,3}(?:\.\d{1,8})?)$/.exec(text);
  if (!m) return null;
  const lat = Number(m[1]);
  // Leaflet lets the world wrap: bring the longitude back into [-180, 180].
  const raw = Number(m[2]);
  const lon = Math.abs(raw) <= 180 ? raw : ((((raw + 180) % 360) + 360) % 360) - 180;
  return Math.abs(lat) <= 90 ? { lat, lon } : null;
}
