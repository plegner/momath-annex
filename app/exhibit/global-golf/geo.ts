/*
 * Global Golf: spherical geometry and map projections.
 * Pure mathematics: no DOM, no visitor-facing text. Angles are in degrees at
 * the interface and radians inside. The Earth is a sphere of mean radius
 * 6371.0088 km, so one degree of arc is about 111.2 km.
 * Ported from the Global Golf v4 prototype (old-prototype/js/golf-geo.js).
 */

export type LatLon = { lat: number; lon: number };

const PI = Math.PI;
export const D2R = PI / 180;
export const R2D = 180 / PI;
export const EARTH_KM = 6371.0088;
export const KM_PER_DEG = EARTH_KM * D2R;
/** Latitude where Mercator's y equals π, which makes the world map an exact square. */
export const MERC_MAX = (2 * Math.atan(Math.exp(PI)) - PI / 2) * R2D;

export const wrapLon = (lon: number) => ((((lon + 540) % 360) + 360) % 360) - 180;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Great-circle (angular) distance in degrees, haversine form. */
export function distance(a: LatLon, b: LatLon): number {
  const p1 = a.lat * D2R;
  const p2 = b.lat * D2R;
  const dl = (b.lon - a.lon) * D2R;
  const h = Math.sin((p2 - p1) / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
  return 2 * Math.asin(Math.min(1, Math.sqrt(h))) * R2D;
}

/** Initial compass bearing (0 = north, 90 = east) of the great circle from a to b. */
export function bearing(a: LatLon, b: LatLon): number {
  const p1 = a.lat * D2R;
  const p2 = b.lat * D2R;
  const dl = (b.lon - a.lon) * D2R;
  const y = Math.sin(dl) * Math.cos(p2);
  const x = Math.cos(p1) * Math.sin(p2) - Math.sin(p1) * Math.cos(p2) * Math.cos(dl);
  return (Math.atan2(y, x) * R2D + 360) % 360;
}

/** Point reached from a on bearing brg after d degrees of arc along a great circle (any d). */
export function destination(a: LatLon, brg: number, d: number): LatLon {
  const p1 = a.lat * D2R;
  const l1 = a.lon * D2R;
  const t = brg * D2R;
  const dd = d * D2R;
  const sinp2 = Math.sin(p1) * Math.cos(dd) + Math.cos(p1) * Math.sin(dd) * Math.cos(t);
  const p2 = Math.asin(clamp(sinp2, -1, 1));
  const l2 = l1 + Math.atan2(Math.sin(t) * Math.sin(dd) * Math.cos(p1), Math.cos(dd) - Math.sin(p1) * sinp2);
  return { lat: p2 * R2D, lon: wrapLon(l2 * R2D) };
}

export function greatCirclePoints(a: LatLon, brg: number, d: number, step = 1): LatLon[] {
  const n = Math.max(2, Math.ceil(Math.abs(d) / step));
  return Array.from({ length: n + 1 }, (_, i) => destination(a, brg, (d * i) / n));
}

/** Mercator: x = longitude, y = ln tan(π/4 + latitude/2), both in radians. */
export const mercY = (lat: number) => Math.log(Math.tan(PI / 4 + (clamp(lat, -89.9, 89.9) * D2R) / 2));
export const mercLat = (y: number) => (2 * Math.atan(Math.exp(y)) - PI / 2) * R2D;

/** Rhumb line (loxodrome): constant compass heading, a straight line on Mercator. Shorter way round. */
export function rhumb(a: LatLon, b: LatLon) {
  const p1 = a.lat * D2R;
  const p2 = b.lat * D2R;
  let dl = (b.lon - a.lon) * D2R;
  if (Math.abs(dl) > PI) dl -= (dl > 0 ? 2 : -2) * PI;
  const dpsi = mercY(b.lat) - mercY(a.lat);
  const q = Math.abs(dpsi) > 1e-12 ? (p2 - p1) / dpsi : Math.cos(p1);
  return {
    distance: Math.sqrt((p2 - p1) ** 2 + q * q * dl * dl) * R2D,
    bearing: (Math.atan2(dl, dpsi) * R2D + 360) % 360,
    dlon: dl * R2D,
  };
}

export function rhumbPoints(a: LatLon, b: LatLon, n = 120): LatLon[] {
  const r = rhumb(a, b);
  const y1 = mercY(a.lat);
  const y2 = mercY(b.lat);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return { lat: mercLat(y1 + (y2 - y1) * t), lon: wrapLon(a.lon + r.dlon * t) };
  });
}

/** Orthographic view centred on (lat0, lon0), north up. Returns [x, y, z]; visible when z > 0. */
export function orthoForward(lat: number, lon: number, lat0: number, lon0: number): [number, number, number] {
  const p = lat * D2R;
  const l = (lon - lon0) * D2R;
  const p0 = lat0 * D2R;
  const cp = Math.cos(p);
  const sp = Math.sin(p);
  return [
    cp * Math.sin(l),
    Math.cos(p0) * sp - Math.sin(p0) * cp * Math.cos(l),
    Math.sin(p0) * sp + Math.cos(p0) * cp * Math.cos(l),
  ];
}

export function orthoInverse(x: number, y: number, lat0: number, lon0: number): LatLon | null {
  const rr = x * x + y * y;
  if (rr > 1) return null;
  const z = Math.sqrt(1 - rr);
  const p0 = lat0 * D2R;
  return {
    lat: Math.asin(clamp(y * Math.cos(p0) + z * Math.sin(p0), -1, 1)) * R2D,
    lon: wrapLon(lon0 + Math.atan2(x, z * Math.cos(p0) - y * Math.sin(p0)) * R2D),
  };
}

/** Point a fraction t of the way along the great circle from a to b. */
export function interpolate(a: LatLon, b: LatLon, t: number): LatLon {
  const d = distance(a, b);
  if (d < 1e-9) return { ...a };
  return destination(a, bearing(a, b), d * t);
}

export const km = (deg: number) => deg * KM_PER_DEG;
