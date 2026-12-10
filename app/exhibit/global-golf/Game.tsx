"use client";

/*
 * Global Golf: the game. A globe (orthographic view) and a Mercator map of
 * the same Earth, side by side. Every swing flies along a great circle.
 * Rendering is plain 2D canvas: the globe is re-projected pixel by pixel
 * from the equirectangular Earth image.
 */

import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { LabCard, Pill, Segmented, Slider, Stat, StatGrid } from "@/components";
import { COURSES, locations } from "./courses";
import * as G from "./geo";
import { T, compassName, fmt } from "./strings";

const HOLE_RADIUS = 2; // degrees of arc (about 222 km)
const PREVIEW_AFTER = 3; // strokes before the landing preview switches on
const FLIGHT_MS = 1600;
const EARTH_SRC = "/exhibits/global-golf/earth-2048.jpg";
const COLORS = {
  shot: "#d69a11",
  aim: "#8b0028",
  preview: "rgba(255,255,255,0.85)",
  rhumb: "#ffffff",
  green: "#1e7537",
};

type Flight = { path: G.LatLon[]; start: number };
type Surface = {
  size: number;
  project: (p: G.LatLon) => { x: number; y: number; visible: boolean };
  wrap: boolean;
};

const kmText = (deg: number) => {
  const v = G.km(deg);
  return (v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v)).toLocaleString("en-US");
};

export default function Game() {
  const [courseIdx, setCourseIdx] = useState(0);
  const [hole, setHole] = useState(0);
  const course = COURSES[courseIdx];
  const locs = useMemo(() => locations(course), [course]);
  const tee = locs[hole];
  const target = locs[hole + 1];

  const [ball, setBall] = useState<G.LatLon>(tee);
  const [strokes, setStrokes] = useState(0);
  const [shots, setShots] = useState<G.LatLon[][]>([]);
  const [scores, setScores] = useState<number[][]>(() => COURSES.map(() => []));
  const [dir, setDir] = useState(270);
  const [dist, setDist] = useState(60);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [flightT, setFlightT] = useState(0);
  const [holed, setHoled] = useState(false);
  const [status, setStatus] = useState(T.ready);
  const [showRhumb, setShowRhumb] = useState(false);
  const [previewMode, setPreviewMode] = useState<"auto" | "on" | "off">("auto");
  const [prediction, setPrediction] = useState<number | null>(null);
  const [center, setCenter] = useState<G.LatLon>(() => G.interpolate(tee, target, 0.5));

  const globeRef = useRef<HTMLCanvasElement>(null);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const earth = useRef<ImageData | null>(null);
  const mercator = useRef<HTMLCanvasElement | null>(null);
  const [loaded, setLoaded] = useState(false);

  // Load the Earth image once, and build a square Mercator copy of it.
  useEffect(() => {
    const img = new window.Image();
    img.src = EARTH_SRC;
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext("2d")!;
      ctx.drawImage(img, 0, 0);
      earth.current = ctx.getImageData(0, 0, c.width, c.height);
      const S = 768;
      const m = document.createElement("canvas");
      m.width = m.height = S;
      const mctx = m.getContext("2d")!;
      for (let row = 0; row < S; row++) {
        const lat = G.mercLat(Math.PI * (1 - (2 * (row + 0.5)) / S));
        const srcY = ((90 - lat) / 180) * img.height;
        mctx.drawImage(c, 0, srcY, img.width, 1, 0, row, S, 1);
      }
      mercator.current = m;
      setLoaded(true);
    };
  }, []);

  const previewOn = previewMode === "on" || (previewMode === "auto" && strokes >= PREVIEW_AFTER);

  const draw = useCallback(() => {
    const globe = globeRef.current;
    const map = mapRef.current;
    if (!globe || !map) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    // ---- globe ----
    const gs = Math.round(globe.clientWidth * dpr);
    if (globe.width !== gs) globe.width = globe.height = gs;
    const g = globe.getContext("2d")!;
    const R = gs / 2 / 1.06;
    g.clearRect(0, 0, gs, gs);
    if (earth.current) {
      const tex = earth.current;
      const img = g.createImageData(gs, gs);
      const p0 = center.lat * G.D2R;
      const sp0 = Math.sin(p0);
      const cp0 = Math.cos(p0);
      for (let py = 0; py < gs; py++) {
        const y = (gs / 2 - py - 0.5) / R;
        for (let px = 0; px < gs; px++) {
          const x = (px + 0.5 - gs / 2) / R;
          const rr = x * x + y * y;
          if (rr > 1) continue;
          const z = Math.sqrt(1 - rr);
          const lat = Math.asin(y * cp0 + z * sp0);
          const lon = center.lon * G.D2R + Math.atan2(x, z * cp0 - y * sp0);
          let u = ((lon / (2 * Math.PI) + 0.5) % 1) * tex.width;
          if (u < 0) u += tex.width;
          const v = (0.5 - lat / Math.PI) * tex.height;
          const si = ((Math.min(tex.height - 1, v | 0) * tex.width + (u | 0)) << 2) >>> 0;
          const di = (py * gs + px) << 2;
          const shade = 0.55 + 0.45 * z; // gentle limb darkening
          img.data[di] = tex.data[si] * shade;
          img.data[di + 1] = tex.data[si + 1] * shade;
          img.data[di + 2] = tex.data[si + 2] * shade;
          img.data[di + 3] = 255;
        }
      }
      g.putImageData(img, 0, 0);
    } else {
      g.fillStyle = "#1c4b8c";
      g.beginPath();
      g.arc(gs / 2, gs / 2, R, 0, Math.PI * 2);
      g.fill();
    }
    const globeSurface: Surface = {
      size: gs,
      wrap: false,
      project: (p) => {
        const q = G.orthoForward(p.lat, p.lon, center.lat, center.lon);
        return { x: gs / 2 + q[0] * R, y: gs / 2 - q[1] * R, visible: q[2] > 0 };
      },
    };

    // ---- map ----
    const ms = Math.round(map.clientWidth * dpr);
    if (map.width !== ms) map.width = map.height = ms;
    const m = map.getContext("2d")!;
    m.clearRect(0, 0, ms, ms);
    if (mercator.current) m.drawImage(mercator.current, 0, 0, ms, ms);
    else {
      m.fillStyle = "#1c4b8c";
      m.fillRect(0, 0, ms, ms);
    }
    const mapSurface: Surface = {
      size: ms,
      wrap: true,
      project: (p) => ({
        x: ((p.lon + 180) / 360) * ms,
        y: ((1 - G.mercY(G.clamp(p.lat, -89.5, 89.5)) / Math.PI) / 2) * ms,
        visible: Math.abs(p.lat) < G.MERC_MAX,
      }),
    };

    for (const [ctx, S] of [
      [g, globeSurface],
      [m, mapSurface],
    ] as const) {
      const line = (pts: G.LatLon[], color: string, width: number, dash: number[] = []) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width * dpr;
        ctx.setLineDash(dash.map((d) => d * dpr));
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        let prev: { x: number; y: number; visible: boolean } | null = null;
        for (const p of pts) {
          const q = S.project(p);
          const jump = prev && S.wrap && Math.abs(q.x - prev.x) > S.size / 2;
          if (!q.visible || !prev || !prev.visible || jump) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
          prev = q;
        }
        ctx.stroke();
        ctx.restore();
      };
      const dot = (p: G.LatLon, r: number, fill: string, stroke = "#fff") => {
        const q = S.project(p);
        if (!q.visible) return;
        ctx.beginPath();
        ctx.arc(q.x, q.y, r * dpr, 0, Math.PI * 2);
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.lineWidth = 2 * dpr;
        ctx.strokeStyle = stroke;
        ctx.stroke();
      };

      // The green: every point within HOLE_RADIUS of the hole, as each view sees it.
      const ring = Array.from({ length: 37 }, (_, i) => G.destination(target, i * 10, HOLE_RADIUS));
      line(ring, COLORS.green, 3);
      if (showRhumb) line(G.rhumbPoints(ball, target, 160), COLORS.rhumb, 2, [6, 6]);
      for (const s of shots) line(s, COLORS.shot, 3);
      if (flight) {
        const n = Math.max(2, Math.round(flight.path.length * flightT));
        line(flight.path.slice(0, n), COLORS.shot, 3.5);
      } else if (!holed) {
        if (previewOn && dist > 0) {
          const pv = G.greatCirclePoints(ball, dir, dist, 0.5);
          line(pv, COLORS.preview, 2, [3, 5]);
          dot(pv[pv.length - 1], 4, "rgba(255,255,255,0.5)");
        }
        line(G.greatCirclePoints(ball, dir, Math.min(dist, 12), 0.25), COLORS.aim, 4);
      }
      // Flag at the hole.
      const tq = S.project(target);
      if (tq.visible) {
        ctx.save();
        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2 * dpr;
        ctx.beginPath();
        ctx.moveTo(tq.x, tq.y);
        ctx.lineTo(tq.x, tq.y - 22 * dpr);
        ctx.stroke();
        ctx.fillStyle = "#8b0028";
        ctx.beginPath();
        ctx.moveTo(tq.x, tq.y - 22 * dpr);
        ctx.lineTo(tq.x + 13 * dpr, tq.y - 17 * dpr);
        ctx.lineTo(tq.x, tq.y - 12 * dpr);
        ctx.fill();
        ctx.restore();
      }
      const ballNow = flight
        ? flight.path[Math.min(flight.path.length - 1, Math.round((flight.path.length - 1) * flightT))]
        : ball;
      dot(ballNow, 5, "#ffffff", "#272b30");
    }
  }, [center, ball, target, shots, flight, flightT, holed, previewOn, dist, dir, showRhumb]);

  useEffect(() => {
    draw();
  }, [draw, loaded]);

  useEffect(() => {
    const onResize = () => draw();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [draw]);

  const land = useEffectEvent((f: Flight) => {
    const end = f.path[f.path.length - 1];
    const miss = G.distance(end, target);
    const n = strokes; // already incremented in swing()
    setShots((s) => [...s, f.path]);
    setFlight(null);
    setBall(end);
    if (miss <= HOLE_RADIUS) {
      setHoled(true);
      setBall(target);
      const next = scores.map((c, i) => (i === courseIdx ? Object.assign([...c], { [hole]: n }) : c));
      setScores(next);
      if (hole === 8) {
        const total = next[courseIdx].reduce((a, b) => a + (b || 0), 0);
        setStatus(fmt(T.complete, { total }));
      } else setStatus(n === 1 ? T.holed1 : fmt(T.holedN, { strokes: n }));
    } else {
      const firstPreview = previewMode === "auto" && n === PREVIEW_AFTER;
      setStatus(fmt(firstPreview ? T.missedPreview : T.missed, { km: kmText(miss) }));
      setCenter(G.interpolate(end, target, 0.5));
    }
  });

  // ---- flight animation ----
  useEffect(() => {
    if (!flight) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - flight.start) / FLIGHT_MS);
      setFlightT(t);
      if (t < 1) frame = requestAnimationFrame(tick);
      else land(flight);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [flight]);

  function swing() {
    if (flight || holed || dist <= 0) return;
    const path = G.greatCirclePoints(ball, dir, dist, 0.5);
    setStrokes((s) => s + 1);
    setStatus(T.flying);
    setFlightT(0);
    setFlight({ path, start: performance.now() });
  }

  function startHole(c: number, h: number) {
    const ls = locations(COURSES[c]);
    setCourseIdx(c);
    setHole(h);
    setBall(ls[h]);
    setStrokes(0);
    setShots([]);
    setHoled(false);
    setFlight(null);
    setStatus(T.ready);
    setCenter(G.interpolate(ls[h], ls[h + 1], 0.5));
  }

  // ---- drag to turn the globe ----
  const drag = useRef<{ x: number; y: number; c: G.LatLon } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, c: center };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag.current || !globeRef.current) return;
    const k = 180 / globeRef.current.clientWidth; // degrees per pixel, roughly
    setCenter({
      lat: G.clamp(drag.current.c.lat + (e.clientY - drag.current.y) * k, -85, 85),
      lon: G.wrapLon(drag.current.c.lon - (e.clientX - drag.current.x) * k),
    });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 15 : 5;
    const moves: Record<string, [number, number]> = {
      ArrowUp: [step, 0],
      ArrowDown: [-step, 0],
      ArrowLeft: [0, -step],
      ArrowRight: [0, step],
    };
    const mv = moves[e.key];
    if (!mv) return;
    e.preventDefault();
    setCenter((c) => ({ lat: G.clamp(c.lat + mv[0], -85, 85), lon: G.wrapLon(c.lon + mv[1]) }));
  };

  const toHole = G.distance(ball, target);
  const gc = G.distance(tee, target);
  const rh = G.rhumb(tee, target);
  const extra = ((rh.distance - gc) / gc) * 100;
  const firstHole = courseIdx === 0 && hole === 0 && strokes === 0 && !flight;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Segmented
          label="Course"
          value={courseIdx}
          onChange={(c) => startHole(c, 0)}
          options={COURSES.map((c, i) => ({ value: i, label: c.name }))}
        />
        <div className="flex flex-wrap gap-4 text-sm text-ink-2">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showRhumb}
              onChange={(e) => setShowRhumb(e.target.checked)}
              className="accent-blue"
            />
            Constant-compass route
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={previewOn}
              onChange={(e) => setPreviewMode(e.target.checked ? "on" : "off")}
              className="accent-blue"
            />
            Preview landing
          </label>
        </div>
      </div>

      <LabCard
        stage={
          <>
            <div className="grid gap-4 sm:grid-cols-2">
              <figure className="m-0 grid gap-2">
                <figcaption className="flex items-center justify-between text-sm text-ink-2">
                  <span>Globe</span>
                  <button
                    type="button"
                    className="text-xs text-blue"
                    onClick={() => setCenter(G.interpolate(ball, target, 0.5))}
                  >
                    Re-centre
                  </button>
                </figcaption>
                <canvas
                  ref={globeRef}
                  tabIndex={0}
                  role="img"
                  aria-label="The globe. Drag, or use the arrow keys, to turn it."
                  className="aspect-square w-full cursor-grab touch-none rounded-xl bg-[#0f2a55] active:cursor-grabbing"
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={() => (drag.current = null)}
                  onPointerCancel={() => (drag.current = null)}
                  onKeyDown={onKey}
                />
              </figure>
              <figure className="m-0 grid gap-2">
                <figcaption className="text-sm text-ink-2">Mercator map</figcaption>
                <canvas
                  ref={mapRef}
                  role="img"
                  aria-label="Mercator map of the same Earth, showing the ball, the hole and the path of each swing."
                  className="aspect-square w-full rounded-xl bg-[#0f2a55]"
                />
              </figure>
            </div>

            {firstHole && (
              <div className="grid gap-2 rounded-xl bg-note/60 p-4 text-sm">
                <p className="m-0 font-medium text-ink">{T.predictTitle}</p>
                <p className="m-0 text-ink-2">{prediction === null ? T.predictBody : T.predictAfter[prediction]}</p>
                <Segmented
                  label="Your prediction"
                  value={prediction}
                  onChange={(d) => {
                    setPrediction(d);
                    setDir(d);
                    setDist(Math.round(gc));
                  }}
                  options={[
                    { value: 270, label: "West" },
                    { value: 0, label: "North" },
                    { value: 90, label: "East" },
                  ]}
                />
              </div>
            )}

            <div className="flex flex-wrap items-end gap-4">
              <Slider
                label="Direction (compass bearing)"
                min={0}
                max={359}
                value={dir}
                onChange={setDir}
                display={`${dir}° ${compassName(dir)}`}
              />
              <Slider
                label="Distance (around the Earth)"
                min={1}
                max={180}
                value={dist}
                onChange={setDist}
                display={`${dist}° · ${kmText(dist)} km`}
              />
              {holed ? (
                hole < 8 ? (
                  <button
                    type="button"
                    onClick={() => startHole(courseIdx, hole + 1)}
                    className="min-h-11 cursor-pointer rounded-lg bg-green px-6 text-sm font-medium text-white"
                  >
                    Next hole →
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => startHole(courseIdx, 0)}
                    className="min-h-11 cursor-pointer rounded-lg bg-green px-6 text-sm font-medium text-white"
                  >
                    Play again
                  </button>
                )
              ) : (
                <button
                  type="button"
                  onClick={swing}
                  disabled={!!flight}
                  className="min-h-11 cursor-pointer rounded-lg bg-burgundy px-7 text-sm font-medium text-white hover:bg-burgundy-700 disabled:opacity-50"
                >
                  Swing
                </button>
              )}
            </div>
            <p role="status" aria-live="polite" className="m-0 text-sm text-ink-2">
              {status}
            </p>
            <p className="m-0 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-3">
              <span>
                <span className="text-gold">━</span> your shots (straight on the globe)
              </span>
              <span>
                <span className="text-burgundy">━</span> your aim
              </span>
              {showRhumb && <span>┅ constant compass heading (straight on the map)</span>}
              <span>
                <span className="text-green">◯</span> the green: within {Math.round(G.km(HOLE_RADIUS))} km
              </span>
            </p>
          </>
        }
        findings={
          <>
            <p className="m-0 text-sm text-ink-3">
              {fmt(T.holeTitle, { n: hole + 1, from: tee.short, to: target.short })}
            </p>
            <div className="grid gap-1">
              <p className="m-0 text-xl font-medium tracking-tight text-[#263c50]">{target.title}</p>
              <p className="m-0 text-xs text-ink-3">{target.place}</p>
              <p className="m-0 text-sm font-medium text-burgundy">{target.idea}</p>
              <p className="m-0 text-sm leading-relaxed text-ink-2">{target.text}</p>
            </div>
            {holed && <Pill>In the hole in {strokes}</Pill>}
            <StatGrid>
              <Stat label="Stroke" value={holed ? strokes : strokes + 1} />
              <Stat label="To the hole" value={`${kmText(toHole)} km`} />
              <Stat label="Shortest route" value={`${kmText(gc)} km`} note="tee to hole, on the globe" />
              <Stat
                label="Constant compass"
                value={`${kmText(rh.distance)} km`}
                note={`heading ${Math.round(rh.bearing)}°, ${extra < 0.5 ? "about the same" : `${Math.round(extra)}% longer`}`}
              />
            </StatGrid>
            <ol className="m-0 grid list-none grid-cols-9 gap-1 p-0" aria-label="Scorecard: strokes per hole">
              {locs.slice(1).map((l, i) => (
                <li
                  key={i}
                  title={`Hole ${i + 1}: ${l.short}`}
                  className={`grid aspect-square place-items-center rounded text-xs tabular-nums ${
                    i === hole
                      ? "bg-blue text-white"
                      : scores[courseIdx][i]
                        ? "bg-green-50 text-green"
                        : "bg-mist text-ink-3"
                  }`}
                >
                  {scores[courseIdx][i] ?? i + 1}
                </li>
              ))}
            </ol>
          </>
        }
      />
    </div>
  );
}
