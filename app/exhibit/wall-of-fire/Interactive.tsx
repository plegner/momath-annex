"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { LabCard, Pill, Segmented, Slider, Stat, StatGrid } from "@/components";
import {
  PRESETS,
  add,
  anglesOf,
  basis,
  cross,
  describe,
  exportSTL,
  extent,
  matches,
  model,
  mul,
  normalFrom,
  project,
  section,
  split,
  type Preset,
  type SolidId,
  type Vec3,
} from "./math";
import { LABEL, POLYGON_DETAIL, PRESET_TEXT, SHAPE_DETAIL, SOLIDS, shapeName } from "./strings";

const RAD = Math.PI / 180;
const SOLID_IDS = Object.keys(SOLIDS) as SolidId[];

type Plane = { tilt: number; turn: number; slide: number };

/** Plane controls (degrees and percent of the way through) for a preset cut. */
function planeOf(p: Preset): Plane {
  const [tilt, turn] = anglesOf(p.n);
  const [lo, hi] = extent(model(p.solid), p.n);
  const slide = ((p.d - (lo + hi) / 2) / ((hi - lo) / 2)) * 100;
  return { tilt: tilt / RAD, turn: ((turn / RAD + 360) % 360) % 360, slide };
}

function useSlicing(solid: SolidId, plane: Plane) {
  return useMemo(() => {
    const m = model(solid);
    const n = normalFrom(plane.tilt * RAD, plane.turn * RAD);
    const [lo, hi] = extent(m, n);
    const s = Math.max(-99.5, Math.min(99.5, plane.slide));
    const d = (lo + hi) / 2 + (s / 100) * ((hi - lo) / 2);
    const sec = section(m, n, d);
    return { m, n, d, sec, shape: describe(m, sec) };
  }, [solid, plane]);
}

export default function Interactive() {
  const start = PRESETS.find((p) => p.id === "cube-equilateral") as Preset;
  const [solid, setSolid] = useState<SolidId>("cube");
  const [plane, setPlane] = useState<Plane>(() => planeOf(start));
  const [selected, setSelected] = useState<string | null>(null);
  const [shown, setShown] = useState<string | null>(null);
  const [found, setFound] = useState<Set<string>>(new Set());
  const [apart, setApart] = useState(false);
  const [sweeping, setSweeping] = useState(false);
  const [view, setView] = useState({ yaw: 0.6, pitch: 0.45 });
  const [prediction, setPrediction] = useState<"yes" | "no" | null>(null);
  const [guidedDone, setGuidedDone] = useState(false);
  const [sizeMM, setSizeMM] = useState(80);

  const { m, n, d, sec, shape } = useSlicing(solid, plane);
  const presets = PRESETS.filter((p) => p.solid === solid);
  const name = shapeName(shape.kind, shape.sides);

  // Mark every shape the current slice matches as found.
  const matched = presets.filter((p) => matches(p.target, m, sec)).map((p) => p.id);
  const matchedKey = matched.join(",");
  const [seenKey, setSeenKey] = useState("");
  if (matchedKey !== seenKey) {
    setSeenKey(matchedKey);
    const ids = matched.filter((id) => !found.has(id));
    if (ids.length) setFound(new Set([...found, ...ids]));
  }

  // Guided question: does the corner triangle keep three sides on the way to the centre?
  const guided = solid === "cube" && !guidedDone;
  const guidedRevealed = guided && prediction !== null && plane.slide <= 5;

  // Sweep the plane back and forth through the solid.
  useEffect(() => {
    if (!sweeping) return;
    let frame = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      setPlane((p) => ({ ...p, slide: 96 * Math.sin((t - t0) * 0.0005) }));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [sweeping]);

  const changePlane = (patch: Partial<Plane>) => {
    setSweeping(false);
    setShown(null);
    setPlane((p) => ({ ...p, ...patch }));
  };
  const chooseSolid = (id: SolidId) => {
    setSweeping(false);
    setSolid(id);
    setSelected(null);
    setShown(null);
    setApart(false);
    if (solid === "cube" && prediction === null) setGuidedDone(true);
    const first = PRESETS.find((p) => p.solid === id) as Preset;
    setPlane(planeOf(first));
  };
  const showPreset = (p: Preset) => {
    setSweeping(false);
    setPlane(planeOf(p));
    setShown(p.id);
  };

  // Drag or arrow keys turn the view.
  const drag = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: PointerEvent<SVGSVGElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    drag.current = { x: e.clientX, y: e.clientY };
    setView((v) => ({ yaw: v.yaw - dx * 0.01, pitch: Math.max(-1.4, Math.min(1.4, v.pitch + dy * 0.01)) }));
  };
  const onKeyDown = (e: KeyboardEvent<SVGSVGElement>) => {
    const step = 0.1;
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    const mv = moves[e.key];
    if (!mv) return;
    e.preventDefault();
    setView((v) => ({ yaw: v.yaw + mv[0], pitch: Math.max(-1.4, Math.min(1.4, v.pitch + mv[1])) }));
  };

  const download = () => {
    const buf = exportSTL(m, n, d, sizeMM);
    if (!buf) return;
    const url = URL.createObjectURL(new Blob([buf], { type: "model/stl" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `wall-of-fire-${solid}-slice.stl`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const text = selected ? PRESET_TEXT[selected] : null;
  const shownText = shown ? PRESET_TEXT[shown] : null;
  const detail = shape.curved || shape.kind in SHAPE_DETAIL ? SHAPE_DETAIL[shape.kind] : POLYGON_DETAIL;

  return (
    <LabCard
      stage={
        <>
          <Segmented
            label={LABEL.solid}
            value={solid}
            onChange={chooseSolid}
            options={SOLID_IDS.map((id) => ({ value: id, label: SOLIDS[id].name }))}
          />
          <Scene
            solid={solid}
            n={n}
            d={d}
            ring={sec.points}
            apart={apart}
            view={view}
            label={LABEL.canvas(SOLIDS[solid].name, name)}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={() => (drag.current = null)}
            onKeyDown={onKeyDown}
          />
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Slider
              label={LABEL.tilt}
              min={0}
              max={180}
              step={0.5}
              value={Math.round(plane.tilt * 2) / 2}
              onChange={(v) => changePlane({ tilt: v })}
              display={`${plane.tilt.toFixed(1)}°`}
            />
            <Slider
              label={LABEL.turn}
              min={0}
              max={360}
              step={0.5}
              value={Math.round(plane.turn * 2) / 2}
              onChange={(v) => changePlane({ turn: v })}
              display={`${plane.turn.toFixed(1)}°`}
            />
            <Slider
              label={LABEL.slide}
              min={-99}
              max={99}
              value={Math.round(plane.slide)}
              onChange={(v) => changePlane({ slide: v })}
              display={`${Math.round(plane.slide)}%`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => setSweeping((s) => !s)}
              aria-pressed={sweeping}
              className="min-h-10 cursor-pointer rounded-lg bg-blue px-5 text-sm font-medium text-white hover:bg-blue/90"
            >
              {sweeping ? LABEL.stop : LABEL.sweep}
            </button>
            <label className="flex min-h-10 cursor-pointer items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                className="size-4 accent-blue"
                checked={apart}
                onChange={(e) => setApart(e.target.checked)}
              />
              {LABEL.apart}
            </label>
          </div>
          <div className="grid gap-2">
            <p className="text-2xs font-medium tracking-widest text-gray-500 uppercase">
              {LABEL.find} · {presets.filter((p) => found.has(p.id)).length}/{presets.length} {LABEL.found}
            </p>
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={selected === p.id}
                  onClick={() => setSelected(selected === p.id ? null : p.id)}
                  className={`min-h-10 cursor-pointer rounded-full border px-3.5 text-sm transition-colors ${
                    selected === p.id
                      ? "border-blue bg-blue-50 text-blue"
                      : "border-gray-200 text-gray-600 hover:text-blue"
                  }`}
                >
                  {found.has(p.id) && (
                    <span className="mr-1 text-green" aria-label="found">
                      ✓
                    </span>
                  )}
                  {PRESET_TEXT[p.id].label}
                </button>
              ))}
            </div>
            {selected && text && (
              <div className="grid gap-2 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
                <p>
                  <strong>{LABEL.hint}:</strong> {text.hint}
                </p>
                <button
                  type="button"
                  onClick={() => showPreset(PRESETS.find((p) => p.id === selected) as Preset)}
                  className="w-fit cursor-pointer font-medium text-blue"
                >
                  {LABEL.showMe}
                </button>
              </div>
            )}
          </div>
        </>
      }
      findings={
        <>
          {guided && (
            <div className="grid gap-2">
              {prediction === null ? (
                <>
                  <p className="text-sm">
                    <strong>{LABEL.predictFirst}</strong> {LABEL.question}
                  </p>
                  <Segmented
                    label={LABEL.prediction}
                    value={prediction}
                    onChange={setPrediction}
                    options={[
                      { value: "yes", label: LABEL.yes },
                      { value: "no", label: LABEL.no },
                    ]}
                  />
                </>
              ) : guidedRevealed ? (
                <p className="text-sm text-gray-600">
                  {prediction === "no" ? LABEL.guidedYes : LABEL.guidedNo}
                  {LABEL.guidedWhy}{" "}
                  <button
                    type="button"
                    className="cursor-pointer font-medium text-blue"
                    onClick={() => setGuidedDone(true)}
                  >
                    OK
                  </button>
                </p>
              ) : (
                <p className="text-sm text-gray-600">{LABEL.slideOn}</p>
              )}
            </div>
          )}
          <p className="text-2xl font-medium tracking-tight">{name}</p>
          {matched.length > 0 && <Pill>{PRESET_TEXT[matched[matched.length - 1]].label} ✓</Pill>}
          <p className="text-sm text-gray-600">{shownText ? `${shownText.why} ${shownText.note ?? ""}` : detail}</p>
          <SliceView points={sec.points2D} label={LABEL.slice(name)} />
          <StatGrid>
            <Stat
              label={LABEL.sides}
              value={shape.curved ? LABEL.curved : shape.kind === "empty" ? "–" : (shape.sides ?? "–")}
            />
            <Stat label={LABEL.area} value={sec.valid ? (sec.area / 4).toFixed(3) : "–"} />
            <Stat label={LABEL.perimeter} value={sec.valid ? (sec.perimeter / 2).toFixed(3) : "–"} />
          </StatGrid>
          <p className="text-xs text-gray-500">{LABEL.units}</p>
          <div className="grid gap-2 border-t border-gray-200 pt-4">
            <label className="flex items-center gap-3 text-sm text-gray-600">
              {LABEL.stlSize}
              <input
                type="number"
                min={20}
                max={300}
                value={sizeMM}
                onChange={(e) => setSizeMM(Math.max(20, Math.min(300, Number(e.target.value) || 80)))}
                className="min-h-10 w-20 rounded-lg border border-gray-200 px-2"
              />
            </label>
            <button
              type="button"
              onClick={download}
              disabled={!sec.valid}
              className="min-h-10 w-fit cursor-pointer rounded-lg border border-blue px-4 text-sm font-medium text-blue hover:bg-blue-50 disabled:opacity-40"
            >
              {LABEL.download}
            </button>
            <p className="text-xs text-gray-500">{LABEL.stlNote}</p>
          </div>
        </>
      }
    />
  );
}

/* ---------- 3D view: an orthographic SVG of the solid and the laser plane ---------- */

type Poly = { pts: Vec3[]; fill: string; stroke: boolean };

function Scene({
  solid,
  n,
  d,
  ring,
  apart,
  view,
  label,
  ...handlers
}: {
  solid: SolidId;
  n: Vec3;
  d: number;
  ring: Vec3[];
  apart: boolean;
  view: { yaw: number; pitch: number };
  label: string;
  onPointerDown: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerMove: (e: PointerEvent<SVGSVGElement>) => void;
  onPointerUp: () => void;
  onKeyDown: (e: KeyboardEvent<SVGSVGElement>) => void;
}) {
  const m = model(solid);
  const P = (p: Vec3) => project(p, view.yaw, view.pitch);
  const toPath = (pts: Vec3[]) =>
    pts
      .map((p, i) => {
        const q = P(p);
        return `${i ? "L" : "M"}${q[0].toFixed(3)} ${(-q[1]).toFixed(3)}`;
      })
      .join("") + "Z";
  const depthOf = (pts: Vec3[]) => pts.reduce((s, p) => s + P(p)[2], 0) / pts.length;
  const facesAway = (pts: Vec3[]) => {
    const nn = cross(
      [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]],
      [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]],
    );
    return P(nn)[2] > 0;
  };
  const strokeFace = (len: number) => !m.curved || len > 4;

  const polys: Poly[] = [];
  let plane: Vec3[] = [];
  if (apart) {
    const parts = split(m, n, d);
    [parts.positive, parts.negative].forEach((piece, k) => {
      const shift = mul(n, k === 0 ? 0.45 : -0.45);
      piece.faces.forEach((f, i) => {
        const pts = f.map((v) => add(piece.vertices[v], shift));
        polys.push({
          pts,
          fill: i === piece.capFace ? "rgba(139,0,40,0.8)" : "rgba(7,71,133,0.12)",
          stroke: i === piece.capFace || strokeFace(f.length),
        });
      });
    });
    polys.sort((a, b) => depthOf(b.pts) - depthOf(a.pts));
  } else {
    const faces = m.faces.map((f) => f.map((v) => m.vertices[v]));
    const back = faces.filter(facesAway);
    const front = faces.filter((f) => !facesAway(f));
    const b = basis(n, d);
    const r = 2.1;
    plane = [
      [-r, -r],
      [r, -r],
      [r, r],
      [-r, r],
    ].map(([x, y]) => add(b.origin, add(mul(b.u, x), mul(b.v, y))));
    back.forEach((pts) => polys.push({ pts, fill: "rgba(7,71,133,0.06)", stroke: strokeFace(pts.length) }));
    polys.push({ pts: plane, fill: "rgba(224,17,43,0.10)", stroke: false });
    if (ring.length >= 3) polys.push({ pts: ring, fill: "rgba(139,0,40,0.8)", stroke: true });
    front.forEach((pts) => polys.push({ pts, fill: "rgba(7,71,133,0.08)", stroke: strokeFace(pts.length) }));
  }

  return (
    <svg
      viewBox="-2.4 -2.1 4.8 4.2"
      className="aspect-[8/7] w-full cursor-grab touch-none rounded-xl border border-gray-200 bg-white active:cursor-grabbing"
      role="img"
      aria-label={label}
      tabIndex={0}
      onPointerDown={handlers.onPointerDown}
      onPointerMove={handlers.onPointerMove}
      onPointerUp={handlers.onPointerUp}
      onPointerCancel={handlers.onPointerUp}
      onKeyDown={handlers.onKeyDown}
    >
      {polys.map((p, i) => (
        <path
          key={i}
          d={toPath(p.pts)}
          fill={p.fill}
          stroke={p.stroke ? (p.fill.startsWith("rgba(139") ? "#8b0028" : "#074785") : "none"}
          strokeWidth={p.stroke ? 0.018 : 0}
          strokeLinejoin="round"
        />
      ))}
      {!apart && plane.length > 0 && (
        <path d={toPath(plane)} fill="none" stroke="#e0112b" strokeWidth="0.012" strokeDasharray="0.06 0.05" />
      )}
    </svg>
  );
}

/** The slice drawn straight on, at true shape. */
function SliceView({ points, label }: { points: [number, number][]; label: string }) {
  if (points.length < 3)
    return <div className="aspect-[4/3] w-full rounded-xl border border-dashed border-gray-200" aria-hidden="true" />;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  // A fixed scale, so slices of different sizes can be compared.
  const k = 0.25;
  const path =
    points.map((p, i) => `${i ? "L" : "M"}${((p[0] - cx) * k).toFixed(4)} ${(-(p[1] - cy) * k).toFixed(4)}`).join("") +
    "Z";
  return (
    <svg
      viewBox="-0.6 -0.45 1.2 0.9"
      className="aspect-[4/3] w-full rounded-xl bg-red-50"
      role="img"
      aria-label={label}
    >
      <path d={path} fill="#8b0028" fillOpacity="0.85" stroke="#8b0028" strokeWidth="0.006" strokeLinejoin="round" />
    </svg>
  );
}
