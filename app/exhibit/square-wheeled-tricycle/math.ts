/*
 * Square-Wheeled Tricycle: a regular n-gon wheel rolling on a road of inverted catenary arches.
 * Pure mathematics: no React, no visitor-facing text.
 *
 * Units: the wheel's apothem (axle to the middle of a side) is 1. The axle runs along y = 0 and
 * each arch of the road is y = −cosh(u) for |u| ≤ L, where L = asinh(tan(π/n)).
 */

export type Point = [number, number];

export type Wheel = {
  /** Number of sides. */
  n: number;
  /** Half the angle a side subtends at the axle: π/n. */
  half: number;
  /** Half the width of one arch: asinh(tan(π/n)). */
  L: number;
  /** Width of one arch: the road's period. */
  period: number;
  /** Axle to corner: 1 / cos(π/n). */
  circumradius: number;
  /** Side length: 2 tan(π/n). */
  side: number;
};

export function wheel(n: number): Wheel {
  const half = Math.PI / n;
  const L = Math.asinh(Math.tan(half));
  return { n, half, L, period: 2 * L, circumradius: 1 / Math.cos(half), side: 2 * Math.tan(half) };
}

/** Which arch x lies on (k) and where on it (u, measured from the arch's centre). */
export function local(w: Wheel, x: number): { k: number; u: number } {
  const k = Math.floor((x + w.L) / w.period);
  return { k, u: x - k * w.period };
}

/** Height of the road at x. */
export function roadY(w: Wheel, x: number): number {
  return -Math.cosh(local(w, x).u);
}

/** Arc length of one arch from its centre to u: sinh(u). At u = L this is tan(π/n), half a side. */
export function archLength(u: number): number {
  return Math.sinh(u);
}

/**
 * The wheel's clockwise turn when the axle is at x (radians). The side touching the road is
 * tangent to it, so it tilts by atan(sinh u); each arch passed adds one side, 2π/n.
 */
export function turnAt(w: Wheel, x: number): number {
  const { k, u } = local(w, x);
  return k * 2 * w.half + Math.atan(Math.sinh(u));
}

/** Rate of turn per unit of forward travel: dθ/dx = 1 / cosh(u). */
export function turnRate(w: Wheel, x: number): number {
  return 1 / Math.cosh(local(w, x).u);
}

/** The wheel's corners with the axle at (x, 0). Corner 0 is the marked one. */
export function corners(w: Wheel, x: number): Point[] {
  const a = turnAt(w, x);
  return Array.from({ length: w.n }, (_, j) => {
    const ang = -Math.PI / 2 - w.half + j * 2 * w.half - a;
    return [x + w.circumradius * Math.cos(ang), w.circumradius * Math.sin(ang)] as Point;
  });
}

/** Height of a point above the road (negative: inside the road). */
export function gap(w: Wheel, p: Point): number {
  return p[1] - roadY(w, p[0]);
}

/**
 * Distance from the axle to the tangent line of the road straight below it: cosh(u) / √(1 + sinh²u),
 * which is exactly 1, the apothem. So the side in contact always sits on the tangent line and the axle
 * never rises or falls.
 */
export function axleToTangent(w: Wheel, x: number): number {
  const u = local(w, x).u;
  return Math.cosh(u) / Math.sqrt(1 + Math.sinh(u) ** 2);
}

/** The lowest any corner gets relative to the road over one arch, sampled finely. Negative means a clash. */
export function lowestCorner(w: Wheel, samples = 2000): number {
  let lo = Infinity;
  for (let i = 0; i <= samples; i++) {
    const x = -w.L + (w.period * i) / samples;
    for (const c of corners(w, x)) lo = Math.min(lo, gap(w, c));
  }
  return lo;
}
