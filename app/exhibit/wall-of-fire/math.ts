/*
 * The Wall of Fire: plane sections of solids, the two cut pieces, and a printable STL.
 * Pure mathematics: no React, no visitor-facing text.
 *
 * Ported from the Digital MoMath concept preview (wall-geometry.js and wall-presets.js, v32).
 * Solids are centred at the origin with coordinates in [−1, 1] (the cube has side 2); curved solids
 * are polygonal approximations. The cutting plane is n · p = d with n a unit vector.
 */

export type Vec3 = [number, number, number];
export type Vec2 = [number, number];
export type SolidId = "cube" | "tetrahedron" | "dodecahedron" | "cylinder" | "cone";

export type Model = {
  id: SolidId;
  vertices: Vec3[];
  faces: number[][];
  edges: [number, number][];
  curved: boolean;
  bounds: Bounds;
  volume: number;
};
type Bounds = { min: Vec3; max: Vec3; size: Vec3 };

export const EPS = 1e-9;

export const add = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const mul = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const length = (a: Vec3) => Math.hypot(a[0], a[1], a[2]);
export const unit = (a: Vec3): Vec3 => mul(a, 1 / length(a));
const mean = (a: Vec3[]): Vec3 => (a.length ? mul(a.reduce(add, [0, 0, 0]), 1 / a.length) : [0, 0, 0]);

export function basis(n: Vec3, d: number): { u: Vec3; v: Vec3; origin: Vec3 } {
  const helper: Vec3 = Math.abs(n[2]) < 0.9 ? [0, 0, 1] : [0, 1, 0];
  const u = unit(cross(helper, n));
  return { u, v: cross(n, u), origin: mul(n, d) };
}

function bounds(vertices: Vec3[]): Bounds {
  if (!vertices.length) return { min: [0, 0, 0], max: [0, 0, 0], size: [0, 0, 0] };
  const min: Vec3 = [Infinity, Infinity, Infinity];
  const max: Vec3 = [-Infinity, -Infinity, -Infinity];
  for (const p of vertices)
    for (let i = 0; i < 3; i++) {
      min[i] = Math.min(min[i], p[i]);
      max[i] = Math.max(max[i], p[i]);
    }
  return { min, max, size: sub(max, min) };
}

function sortAround(points: Vec3[], n: Vec3): number[] {
  const b = basis(n, 0);
  const c = mean(points);
  return points
    .map((p, i) => ({ i, a: Math.atan2(dot(sub(p, c), b.v), dot(sub(p, c), b.u)) }))
    .sort((a, b) => a.a - b.a)
    .map((v) => v.i);
}

function orientFace(ids: number[], vertices: Vec3[]): number[] {
  const pts = ids.map((i) => vertices[i]);
  const c = mean(pts);
  let normal: Vec3 = [0, 0, 0];
  for (let i = 1; i < pts.length - 1; i++) {
    normal = cross(sub(pts[i], pts[0]), sub(pts[i + 1], pts[0]));
    if (length(normal) > EPS) break;
  }
  if (dot(normal, c) < 0) ids.reverse();
  return ids;
}

/** Faces of the convex hull of a small point set (used for the dodecahedron). */
function convexFaces(vertices: Vec3[]): number[][] {
  const faces: number[][] = [];
  const seen = new Set<string>();
  const count = vertices.length;
  for (let a = 0; a < count - 2; a++)
    for (let b = a + 1; b < count - 1; b++)
      for (let c = b + 1; c < count; c++) {
        let n = cross(sub(vertices[b], vertices[a]), sub(vertices[c], vertices[a]));
        if (length(n) < EPS) continue;
        n = unit(n);
        let d = dot(n, vertices[a]);
        const distances = vertices.map((v) => dot(n, v) - d);
        if (distances.some((v) => v > EPS) && distances.some((v) => v < -EPS)) continue;
        if (distances.some((v) => v > EPS)) {
          n = mul(n, -1);
          d = -d;
        }
        const ids: number[] = [];
        vertices.forEach((v, i) => {
          if (Math.abs(dot(n, v) - d) < 1e-8) ids.push(i);
        });
        const key = ids.join(",");
        if (seen.has(key)) continue;
        seen.add(key);
        const order = sortAround(
          ids.map((i) => vertices[i]),
          n,
        );
        faces.push(order.map((i) => ids[i]));
      }
  return faces;
}

export function triangulate(vertices: Vec3[], faces: number[][]): Vec3[][] {
  const out: Vec3[][] = [];
  for (const face of faces) {
    if (face.length === 3) {
      const tri = face.map((i) => vertices[i]);
      if (length(cross(sub(tri[1], tri[0]), sub(tri[2], tri[0]))) > 1e-13) out.push(tri);
      continue;
    }
    // A centre fan keeps every boundary vertex, including collinear ones where a cut passes through an edge.
    const c = mean(face.map((i) => vertices[i]));
    face.forEach((index, i) => {
      const a = vertices[index];
      const b = vertices[face[(i + 1) % face.length]];
      if (length(cross(sub(a, c), sub(b, c))) > 1e-13) out.push([c, a, b]);
    });
  }
  return out;
}

export function volume(triangles: Vec3[][]): number {
  return triangles.reduce((v, t) => v + dot(t[0], cross(t[1], t[2])) / 6, 0);
}

function finishModel(id: SolidId, vertices: Vec3[], faces: number[][]): Model {
  faces = faces.map((f) => orientFace(f, vertices));
  const edges: [number, number][] = [];
  const seen = new Set<string>();
  for (const face of faces)
    face.forEach((a, i) => {
      const b = face[(i + 1) % face.length];
      const e: [number, number] = a < b ? [a, b] : [b, a];
      const k = e.join(",");
      if (!seen.has(k)) {
        seen.add(k);
        edges.push(e);
      }
    });
  return {
    id,
    vertices,
    faces,
    edges,
    curved: id === "cone" || id === "cylinder",
    bounds: bounds(vertices),
    volume: volume(triangulate(vertices, faces)),
  };
}

const cache = new Map<string, Model>();

export function model(id: SolidId, segments = 128): Model {
  const key = `${id}:${segments}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const vertices: Vec3[] = [];
  let faces: number[][] = [];
  if (id === "cube") {
    vertices.push([-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1], [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]);
    faces = [
      [0, 3, 2, 1],
      [4, 5, 6, 7],
      [0, 1, 5, 4],
      [1, 2, 6, 5],
      [2, 3, 7, 6],
      [3, 0, 4, 7],
    ];
  } else if (id === "tetrahedron") {
    vertices.push([1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]);
    faces = [
      [0, 1, 2],
      [0, 3, 1],
      [0, 2, 3],
      [1, 3, 2],
    ];
  } else if (id === "dodecahedron") {
    const p = (1 + Math.sqrt(5)) / 2;
    const q = 1 / p;
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) vertices.push([x, y, z]);
    for (const a of [-1, 1])
      for (const b of [-1, 1]) vertices.push([0, a * q, b * p], [a * q, b * p, 0], [a * p, 0, b * q]);
    faces = convexFaces(vertices);
  } else if (id === "cylinder") {
    for (const z of [-1, 1])
      for (let i = 0; i < segments; i++) {
        const a = (2 * Math.PI * i) / segments;
        vertices.push([Math.cos(a), Math.sin(a), z]);
      }
    faces.push(
      Array.from({ length: segments }, (_, i) => segments - 1 - i),
      Array.from({ length: segments }, (_, i) => segments + i),
    );
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments;
      faces.push([i, j, segments + j, segments + i]);
    }
  } else {
    for (let i = 0; i < segments; i++) {
      const a = (2 * Math.PI * i) / segments;
      vertices.push([Math.cos(a), Math.sin(a), -1]);
    }
    vertices.push([0, 0, 1]);
    faces.push(Array.from({ length: segments }, (_, i) => segments - 1 - i));
    for (let i = 0; i < segments; i++) faces.push([i, (i + 1) % segments, segments]);
  }
  const result = finishModel(id, vertices, faces);
  cache.set(key, result);
  return result;
}

/** The range of d for which the plane n · p = d meets the solid. */
export function extent(m: Model, n: Vec3): [number, number] {
  let lo = Infinity;
  let hi = -Infinity;
  for (const v of m.vertices) {
    lo = Math.min(lo, dot(n, v));
    hi = Math.max(hi, dot(n, v));
  }
  return [lo, hi];
}

const pointKey = (p: Vec3) => p.map((v) => Math.round(v / EPS)).join(",");

function cutBoundary(m: Model, n: Vec3, d: number): Vec3[] {
  const points: Vec3[] = [];
  const seen = new Set<string>();
  const insert = (p: Vec3) => {
    const key = pointKey(p);
    if (!seen.has(key)) {
      seen.add(key);
      points.push(p);
    }
  };
  const signed = m.vertices.map((p) => dot(n, p) - d);
  m.vertices.forEach((p, i) => {
    if (Math.abs(signed[i]) <= EPS) insert([...p]);
  });
  for (const [a, b] of m.edges) {
    const da = signed[a];
    const db = signed[b];
    if ((da > EPS && db < -EPS) || (da < -EPS && db > EPS)) {
      const t = da / (da - db);
      let p = add(m.vertices[a], mul(sub(m.vertices[b], m.vertices[a]), t));
      p = sub(p, mul(n, dot(n, p) - d));
      insert(p);
    }
  }
  return sortAround(points, n).map((i) => points[i]);
}

function cleanCollinear(points: Vec3[]): Vec3[] {
  if (points.length < 3) return points;
  const out = [...points];
  let changed = true;
  while (changed && out.length > 3) {
    changed = false;
    for (let i = 0; i < out.length; i++) {
      const a = out[(i + out.length - 1) % out.length];
      const b = out[i];
      const c = out[(i + 1) % out.length];
      const ab = sub(b, a);
      const bc = sub(c, b);
      if (length(cross(ab, bc)) <= 1e-8 * (length(ab) + length(bc)) && dot(ab, bc) >= 0) {
        out.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return out;
}

export type Section = {
  normal: Vec3;
  offset: number;
  points: Vec3[];
  points2D: Vec2[];
  area: number;
  perimeter: number;
  sides: number;
  valid: boolean;
};

export function section(m: Model, normal: Vec3, offset: number): Section {
  const l = length(normal);
  const n = mul(normal, 1 / l);
  const d = offset / l;
  const b = basis(n, d);
  const points = cleanCollinear(cutBoundary(m, n, d));
  const points2D = points.map((v): Vec2 => [dot(v, b.u), dot(v, b.v)]);
  let twice = 0;
  let perimeter = 0;
  for (let i = 0; i < points2D.length; i++) {
    const a = points2D[i];
    const c = points2D[(i + 1) % points2D.length];
    twice += a[0] * c[1] - c[0] * a[1];
    perimeter += Math.hypot(a[0] - c[0], a[1] - c[1]);
  }
  const area = Math.abs(twice) / 2;
  const valid = points.length >= 3 && area > 1e-10;
  return { normal: n, offset: d, points, points2D, area, perimeter, sides: valid ? points.length : 0, valid };
}

export type Piece = { vertices: Vec3[]; faces: number[][]; triangles: Vec3[][]; volume: number; capFace: number };

/** The two closed pieces on either side of the plane. */
export function split(m: Model, normal: Vec3, offset: number) {
  const cut = section(m, normal, offset);
  const n = cut.normal;
  const d = cut.offset;
  const signed = m.vertices.map((p) => {
    const v = dot(n, p) - d;
    return Math.abs(v) < EPS ? 0 : v;
  });
  const all: Vec3[] = m.vertices.map((p) => [...p] as Vec3);
  const edgeCuts = new Map<string, number>();
  const intersect = (a: number, b: number) => {
    if (signed[a] === 0) return a;
    if (signed[b] === 0) return b;
    const key = a < b ? `${a},${b}` : `${b},${a}`;
    const hit = edgeCuts.get(key);
    if (hit !== undefined) return hit;
    const t = signed[a] / (signed[a] - signed[b]);
    let p = add(all[a], mul(sub(all[b], all[a]), t));
    p = sub(p, mul(n, dot(n, p) - d));
    const i = all.length;
    all.push(p);
    signed.push(0);
    edgeCuts.set(key, i);
    return i;
  };
  const clipFace = (face: number[], sign: number) => {
    const output: number[] = [];
    for (let i = 0; i < face.length; i++) {
      const a = face[i];
      const b = face[(i + 1) % face.length];
      const insideA = sign * signed[a] >= 0;
      const insideB = sign * signed[b] >= 0;
      if (insideA) output.push(a);
      if (insideA !== insideB) output.push(intersect(a, b));
    }
    const result = output.filter((v, i) => i === 0 || v !== output[i - 1]);
    if (result.length > 1 && result[0] === result[result.length - 1]) result.pop();
    return result.length >= 3 ? result : null;
  };
  const makePiece = (sign: number): Piece => {
    if (!m.vertices.some((_, i) => sign * signed[i] > EPS))
      return { vertices: [], faces: [], triangles: [], volume: 0, capFace: -1 };
    const faces = m.faces.map((f) => clipFace(f, sign)).filter((f): f is number[] => f !== null);
    // Keep every boundary point used by the clipped surface in the cap, so no edge is left unmatched.
    const boundaryIds = Array.from(new Set(faces.flat().filter((i) => signed[i] === 0)));
    let capFace = -1;
    if (boundaryIds.length >= 3 && cut.valid) {
      const cap = sortAround(
        boundaryIds.map((i) => all[i]),
        n,
      ).map((i) => boundaryIds[i]);
      if (sign > 0) cap.reverse();
      const key = [...cap].sort((a, b) => a - b).join(",");
      const existing = faces.findIndex((f) => [...f].sort((a, b) => a - b).join(",") === key);
      if (existing < 0) {
        capFace = faces.length;
        faces.push(cap);
      } else capFace = existing;
    }
    const used = Array.from(new Set(faces.flat()));
    const indexMap = new Map(used.map((v, i) => [v, i]));
    const vertices = used.map((i) => all[i]);
    const localFaces = faces.map((f) => f.map((i) => indexMap.get(i) as number));
    const triangles = triangulate(vertices, localFaces);
    return { vertices, faces: localFaces, triangles, volume: volume(triangles), capFace };
  };
  const positive = makePiece(1);
  const negative = makePiece(-1);
  const minVolume = Math.max(1e-10, m.volume * 1e-10);
  return {
    positive,
    negative,
    section: cut,
    valid: cut.valid && positive.volume > minVolume && negative.volume > minVolume,
  };
}

/** One binary STL with both closed pieces lying on their cut faces, side by side, in millimetres. */
export function exportSTL(m: Model, n: Vec3, d: number, sizeMM = 80, gapMM = 6): ArrayBuffer | null {
  const parts = split(m, n, d);
  if (!parts.valid) return null;
  const normal = parts.section.normal;
  const offset = parts.section.offset;
  const { u, v } = basis(normal, offset);
  const scale = sizeMM / Math.max(...m.bounds.size);
  const rotatePoint = (p: Vec3, sign: number): Vec3 => {
    const z = sign * (dot(normal, p) - offset) * scale;
    return [dot(u, p) * scale, sign * dot(v, p) * scale, Math.abs(z) < 1e-7 ? 0 : z];
  };
  const packed: Vec3[][] = [];
  let nextX = 0;
  [parts.positive, parts.negative].forEach((piece, i) => {
    const sign = i === 0 ? 1 : -1;
    const rotated = piece.vertices.map((p) => rotatePoint(p, sign));
    const box = bounds(rotated);
    const translation: Vec3 = [nextX - box.min[0], -box.min[1], 0];
    packed.push(...piece.triangles.map((t) => t.map((p) => add(rotatePoint(p, sign), translation))));
    nextX = box.max[0] - box.min[0] + nextX + gapMM;
  });
  const buffer = new ArrayBuffer(84 + 50 * packed.length);
  const view = new DataView(buffer);
  const header = "MoMath Digital Annex | Wall of Fire | two closed cut pieces | millimetres";
  for (let i = 0; i < header.length && i < 80; i++) view.setUint8(i, header.charCodeAt(i));
  view.setUint32(80, packed.length, true);
  let cursor = 84;
  for (const tri of packed) {
    const fn = unit(cross(sub(tri[1], tri[0]), sub(tri[2], tri[0])));
    for (const p of [fn, ...tri])
      for (const value of p) {
        view.setFloat32(cursor, value, true);
        cursor += 4;
      }
    view.setUint16(cursor, 0, true);
    cursor += 2;
  }
  return buffer;
}

/* ---------- Recognising the slice (from wall-presets.js) ---------- */

export type ShapeKind =
  | "empty"
  | "triangle"
  | "equilateral-triangle"
  | "square"
  | "rectangle"
  | "symmetric-pentagon"
  | "polygon"
  | "regular-polygon"
  | "circle"
  | "ellipse"
  | "half-ellipse"
  | "clipped-ellipse"
  | "thin-rectangle"
  | "parabola"
  | "hyperbola"
  | "pair-of-lines"
  | "near-tip";

export type Shape = { kind: ShapeKind; sides: number | null; regular: boolean; curved: boolean };

const dist2 = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const sub2 = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]];
const dot2 = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1];

/** Side count, regularity and right angles, tolerant of tiny edges near a vertex. */
export function polygonMetrics(points2D: Vec2[]) {
  const points = points2D.map((p) => [...p] as Vec2);
  if (points.length < 3) return { points, sides: points.length, regular: false, right: false };
  const scale = Math.max(...points.map((p, i) => dist2(p, points[(i + 1) % points.length])));
  const tiny = scale * 0.012;
  let changed = true;
  while (changed && points.length > 3) {
    changed = false;
    for (let i = 0; i < points.length; i++) {
      if (dist2(points[i], points[(i + 1) % points.length]) < tiny) {
        points.splice((i + 1) % points.length, 1);
        changed = true;
        break;
      }
    }
  }
  const edges = points.map((p, i) => sub2(points[(i + 1) % points.length], p));
  const lengths = edges.map((e) => Math.hypot(e[0], e[1]));
  const avg = lengths.reduce((a, b) => a + b, 0) / lengths.length;
  const turns = edges.map(
    (e, i) => dot2(e, edges[(i + 1) % edges.length]) / (lengths[i] * lengths[(i + 1) % edges.length]),
  );
  const spread = (Math.max(...lengths) - Math.min(...lengths)) / avg;
  const angleError = Math.max(...turns.map((t) => Math.abs(t - Math.cos((2 * Math.PI) / points.length))));
  const regular = spread < 0.035 && angleError < 0.045;
  const right = points.length === 4 && Math.max(...turns.map(Math.abs)) < 0.045;
  return { points, sides: points.length, regular, right };
}

function pentagonMirror(points: Vec2[]): boolean {
  if (points.length !== 5) return false;
  const center: Vec2 = [points.reduce((s, p) => s + p[0], 0) / 5, points.reduce((s, p) => s + p[1], 0) / 5];
  const radius = Math.max(...points.map((p) => dist2(p, center)));
  let error = Infinity;
  // A mirror axis of an odd polygon passes through a vertex and the centre.
  for (let i = 0; i < 5; i++) {
    const dir = sub2(points[i], center);
    const l = Math.hypot(dir[0], dir[1]);
    if (l < 1e-8) continue;
    const axis: Vec2 = [dir[0] / l, dir[1] / l];
    let candidate = 0;
    for (let j = 0; j < 5; j++) {
      const rel = sub2(points[j], center);
      const along = dot2(rel, axis);
      const reflected: Vec2 = [center[0] + 2 * along * axis[0] - rel[0], center[1] + 2 * along * axis[1] - rel[1]];
      candidate = Math.max(candidate, dist2(reflected, points[(2 * i - j + 10) % 5]) / radius);
    }
    error = Math.min(error, candidate);
  }
  return error < 0.025;
}

function cylinderShape(n: Vec3, d: number): Shape {
  const s = Math.hypot(n[0], n[1]);
  const c = n[2];
  if (Math.abs(c) < 0.014) {
    const half = Math.sqrt(Math.max(0, 1 - d * d));
    return { kind: half < 0.16 ? "thin-rectangle" : "rectangle", sides: 4, regular: false, curved: false };
  }
  if (s < 0.025) return { kind: "circle", sides: null, regular: true, curved: true };
  const center = d / c;
  const span = s / Math.abs(c);
  const lo = center - span;
  const hi = center + span;
  if (lo >= -1.015 && hi <= 1.015) return { kind: "ellipse", sides: null, regular: false, curved: true };
  const half = (Math.abs(center - 1) < 0.025 && lo >= -1.015) || (Math.abs(center + 1) < 0.025 && hi <= 1.015);
  return { kind: half ? "half-ellipse" : "clipped-ellipse", sides: null, regular: false, curved: true };
}

/** The cone has radius 1 and height 2, so its sides slope with tan(half-angle) = 1/2. */
function coneShape(n: Vec3, d: number): Shape {
  const s = Math.hypot(n[0], n[1]);
  const c = n[2];
  const q = c * c - 0.25 * s * s;
  const apex = Math.abs(d - c) < 0.02;
  if (apex && q < -0.02) return { kind: "pair-of-lines", sides: 3, regular: false, curved: false };
  if (s < 0.025) return { kind: "circle", sides: null, regular: true, curved: true };
  if (Math.abs(q) < 0.012 && !apex) return { kind: "parabola", sides: null, regular: false, curved: true };
  if (q < 0 && !apex) return { kind: "hyperbola", sides: null, regular: false, curved: true };
  if (q > 0) {
    const clipped = Math.abs(d + c) < s + 0.001;
    return { kind: clipped ? "clipped-ellipse" : "ellipse", sides: null, regular: false, curved: true };
  }
  return { kind: "near-tip", sides: null, regular: false, curved: true };
}

export function describe(m: Model, sec: Section): Shape {
  if (!sec.valid || sec.area <= 1e-7) return { kind: "empty", sides: 0, regular: false, curved: false };
  if (m.id === "cylinder") return cylinderShape(sec.normal, sec.offset);
  if (m.id === "cone") return coneShape(sec.normal, sec.offset);
  const pm = polygonMetrics(sec.points2D);
  let kind: ShapeKind = "polygon";
  if (pm.sides === 3) kind = pm.regular ? "equilateral-triangle" : "triangle";
  else if (pm.sides === 4 && pm.right) kind = pm.regular ? "square" : "rectangle";
  else if (pm.sides === 5 && !pm.regular && pentagonMirror(pm.points)) kind = "symmetric-pentagon";
  else if (pm.regular) kind = "regular-polygon";
  return { kind, sides: pm.sides, regular: pm.regular, curved: false };
}

export type Target =
  | "square"
  | "rectangle"
  | "irregular-triangle"
  | "equilateral-triangle"
  | "symmetric-pentagon"
  | "regular-hexagon"
  | "triangle"
  | "pentagon"
  | "hexagon"
  | "decagon"
  | "circle"
  | "ellipse"
  | "half-ellipse"
  | "thin-rectangle"
  | "parabola"
  | "hyperbola"
  | "pair-of-lines";

/** Does the current slice count as the target shape? */
export function matches(target: Target, m: Model, sec: Section): boolean {
  const shape = describe(m, sec);
  if (shape.kind === "empty") return false;
  if (m.id === "cylinder" && target === "rectangle")
    return shape.kind === "rectangle" || shape.kind === "thin-rectangle";
  if (m.curved) return shape.kind === target;
  const pm = polygonMetrics(sec.points2D);
  switch (target) {
    case "triangle":
      return pm.sides === 3;
    case "irregular-triangle":
      return pm.sides === 3 && !pm.regular;
    case "equilateral-triangle":
      return pm.sides === 3 && pm.regular;
    case "square":
      return pm.sides === 4 && pm.right && pm.regular;
    case "rectangle":
      return pm.sides === 4 && pm.right;
    case "symmetric-pentagon":
      return shape.kind === "symmetric-pentagon";
    case "pentagon":
      return pm.sides === 5;
    case "hexagon":
      return pm.sides === 6;
    case "regular-hexagon":
      return pm.sides === 6 && pm.regular;
    case "decagon":
      return pm.sides === 10;
    default:
      return false;
  }
}

/** Orthographic view: turn by yaw about z, then tip by pitch. Returns screen x, screen y (up) and depth. */
export function project(p: Vec3, yaw: number, pitch: number): Vec3 {
  const x1 = p[0] * Math.cos(yaw) - p[1] * Math.sin(yaw);
  const y1 = p[0] * Math.sin(yaw) + p[1] * Math.cos(yaw);
  return [x1, p[2] * Math.cos(pitch) + y1 * Math.sin(pitch), y1 * Math.cos(pitch) - p[2] * Math.sin(pitch)];
}

/** Tilt (from the vertical) and turn (around it) of a unit normal, in radians. */
export function anglesOf(n: Vec3): [number, number] {
  const u = unit(n);
  return [Math.acos(Math.max(-1, Math.min(1, u[2]))), Math.atan2(u[1], u[0])];
}

export function normalFrom(tilt: number, turn: number): Vec3 {
  return [Math.sin(tilt) * Math.cos(turn), Math.sin(tilt) * Math.sin(turn), Math.cos(tilt)];
}

/* ---------- Verified example cuts (from wall-presets.js) ---------- */

const PHI = (1 + Math.sqrt(5)) / 2;
const tilted = (deg: number): Vec3 => [Math.sin((deg * Math.PI) / 180), 0, Math.cos((deg * Math.PI) / 180)];

export type Preset = { id: string; solid: SolidId; target: Target; n: Vec3; d: number };

const preset = (solid: SolidId, key: string, target: Target, n: Vec3, d: number): Preset => ({
  id: `${solid}-${key}`,
  solid,
  target,
  n: unit(n),
  d,
});

export const PRESETS: Preset[] = [
  preset("cube", "square", "square", [0, 0, 1], 0),
  preset("cube", "rectangle", "rectangle", [1, 1, 0], 0),
  preset("cube", "triangle", "irregular-triangle", [1, 1.4, 1.8], 1.15),
  preset("cube", "equilateral", "equilateral-triangle", [1, 1, 1], 1.15),
  preset("cube", "pentagon", "symmetric-pentagon", [2, 2, 3], -1 / Math.sqrt(17)),
  preset("cube", "hexagon", "regular-hexagon", [1, 1, 1], 0),
  preset("tetrahedron", "triangle", "triangle", [1, 1, 1], 0),
  preset("tetrahedron", "rectangle", "rectangle", [0, 0, 1], 0.35),
  preset("tetrahedron", "square", "square", [0, 0, 1], 0),
  preset("dodecahedron", "triangle", "triangle", [0, 1, PHI], 1.5),
  preset("dodecahedron", "equilateral", "equilateral-triangle", [1, 1, 1], 1.4),
  preset("dodecahedron", "rectangle", "rectangle", [0, 0, 1], 1.3),
  preset("dodecahedron", "square", "square", [0, 0, 1], 1),
  preset("dodecahedron", "pentagon", "pentagon", [0, PHI, 1], 0.8),
  preset("dodecahedron", "hexagon", "hexagon", [1, 1, 1], 0),
  preset("dodecahedron", "decagon", "decagon", [0, PHI, 1], 0),
  preset("cylinder", "circle", "circle", [0, 0, 1], 0),
  preset("cylinder", "rectangle", "rectangle", [1, 0, 0], 0),
  preset("cylinder", "ellipse", "ellipse", tilted(30), 0),
  preset("cylinder", "half-ellipse", "half-ellipse", tilted(45), Math.SQRT1_2),
  preset("cylinder", "thin-rectangle", "thin-rectangle", [1, 0, 0], 0.995),
  preset("cone", "circle", "circle", [0, 0, 1], 0),
  preset("cone", "ellipse", "ellipse", tilted(35), 0),
  preset("cone", "parabola", "parabola", [2, 0, 1], 0),
  preset("cone", "hyperbola", "hyperbola", [1, 0, 0], 0.35),
  preset("cone", "lines", "pair-of-lines", [1, 0, 0], 0),
];
