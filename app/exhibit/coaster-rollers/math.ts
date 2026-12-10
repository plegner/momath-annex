/*
 * Coaster Rollers: plane geometry of rollers.
 * Pure mathematics: no React, no visitor-facing text. Lengths are in mm.
 */

export type Point = [number, number];

export type ShapeId = "reuleaux3" | "reuleaux5" | "circle" | "triangle" | "square";

/** The nominal width every shape is built from. */
export const WIDTH_MM = 40;

const TAU = Math.PI * 2;

/**
 * Reuleaux polygon with an odd number n of vertices and width w.
 * The vertices lie on a circle of radius r, where w = 2r cos(π / 2n).
 * Each side is an arc of radius w centred on the opposite vertex.
 */
export function reuleaux(n: number, w: number, samplesPerArc = 90): Point[] {
  const r = w / (2 * Math.cos(Math.PI / (2 * n)));
  const k = (n - 1) / 2;
  const v: Point[] = Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + (i * TAU) / n;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    // The arc centred at vertex i joins the two vertices opposite it.
    const c = v[i];
    const a = v[(i + k) % n];
    const b = v[(i + k + 1) % n];
    let t0 = Math.atan2(a[1] - c[1], a[0] - c[0]);
    let t1 = Math.atan2(b[1] - c[1], b[0] - c[0]);
    while (t1 < t0) t1 += TAU;
    if (t1 - t0 > Math.PI) [t0, t1] = [t1, t0 + TAU];
    for (let s = 0; s < samplesPerArc; s++) {
      const t = t0 + ((t1 - t0) * s) / samplesPerArc;
      pts.push([c[0] + w * Math.cos(t), c[1] + w * Math.sin(t)]);
    }
  }
  return sortByAngle(pts);
}

/** Regular polygon with straight sides; for odd n, the vertices of the matching Reuleaux polygon. */
export function regularPolygon(n: number, circumradius: number, samplesPerSide = 60): Point[] {
  const v: Point[] = Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + (i * TAU) / n;
    return [circumradius * Math.cos(a), circumradius * Math.sin(a)];
  });
  const pts: Point[] = [];
  for (let i = 0; i < n; i++) {
    const a = v[i];
    const b = v[(i + 1) % n];
    for (let s = 0; s < samplesPerSide; s++) {
      const t = s / samplesPerSide;
      pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return pts;
}

export function circle(w: number, samples = 360): Point[] {
  return Array.from({ length: samples }, (_, i) => {
    const t = (i * TAU) / samples;
    return [(w / 2) * Math.cos(t), (w / 2) * Math.sin(t)];
  });
}

function sortByAngle(pts: Point[]): Point[] {
  return pts
    .map((p) => [Math.atan2(p[1], p[0]), p] as const)
    .sort((a, b) => a[0] - b[0])
    .map(([, p]) => p);
}

/** Boundary of each roller shape, centred on its centroid. */
export function shapePoints(id: ShapeId, w = WIDTH_MM): Point[] {
  switch (id) {
    case "reuleaux3":
      return reuleaux(3, w);
    case "reuleaux5":
      return reuleaux(5, w);
    case "circle":
      return circle(w);
    case "triangle":
      // The straight-sided triangle on the same three corners as the Reuleaux triangle.
      return regularPolygon(3, w / Math.sqrt(3));
    case "square":
      return regularPolygon(4, w / Math.SQRT2);
  }
}

export function rotate(pts: Point[], angle: number): Point[] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return pts.map(([x, y]) => [x * c - y * s, x * s + y * c]);
}

/** Vertical extent of the shape turned by `angle`: the gap between floor and board. */
export function heightAt(pts: Point[], angle: number): number {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  let lo = Infinity;
  let hi = -Infinity;
  for (const [x, y] of pts) {
    const yy = x * s + y * c;
    if (yy < lo) lo = yy;
    if (yy > hi) hi = yy;
  }
  return hi - lo;
}

/** Lowest y of the shape turned by `angle` (where it touches the floor). */
export function lowestAt(pts: Point[], angle: number): number {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  let lo = Infinity;
  for (const [x, y] of pts) lo = Math.min(lo, x * s + y * c);
  return lo;
}

/** Heights for a full turn, sampled every `stepDeg` degrees. */
export function heightProfile(pts: Point[], stepDeg = 1): number[] {
  const out: number[] = [];
  for (let d = 0; d <= 360; d += stepDeg) out.push(heightAt(pts, (d * Math.PI) / 180));
  return out;
}

export function perimeter(pts: Point[]): number {
  let p = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % pts.length];
    p += Math.hypot(b[0] - a[0], b[1] - a[1]);
  }
  return p;
}

export function toPath(pts: Point[], ox = 0, oy = 0, scale = 1, flipY = true): string {
  return (
    pts
      .map(
        ([x, y], i) => `${i ? "L" : "M"}${(ox + x * scale).toFixed(2)} ${(oy + (flipY ? -y : y) * scale).toFixed(2)}`,
      )
      .join("") + "Z"
  );
}
