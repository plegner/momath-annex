"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabCard, Pill, Segmented, Slider, Stat, StatGrid } from "@/components";
import { corners, gap, local, roadY, turnRate, wheel, type Wheel } from "./math";
import { LABEL, WHEELS } from "./strings";

const RED = "#8b0028";
const YELLOW = "#d69a11";
const GREEN = "#1e7537";
const BLUE = "#074785";
const ROAD_FILL = "#dbe5ee";
const ARCHES = 6;
const CLASH = -1e-3;

type Prediction = "bob" | "level";

function draw(canvas: HTMLCanvasElement, w: Wheel, travel: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const dpr = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(W * dpr)) canvas.width = Math.round(W * dpr);
  if (canvas.height !== Math.round(H * dpr)) canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const x0 = -w.L;
  const X = x0 + travel;
  const top = w.circumradius + 0.35;
  const bottom = -w.circumradius - 0.45;
  const S = H / (top - bottom);
  // Keep the axle at 40% of the width once it gets there.
  const camX = Math.max(x0 - w.circumradius - 0.3, X - (0.4 * W) / S);
  const sx = (x: number) => (x - camX) * S;
  const sy = (y: number) => (top - y) * S;
  const xMax = camX + W / S;

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  // Grid at quarter units.
  ctx.strokeStyle = "#eef2f6";
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let gx = Math.ceil(camX * 4) / 4; gx <= xMax; gx += 0.25) {
    const p = Math.round(sx(gx)) + 0.5;
    ctx.moveTo(p, 0);
    ctx.lineTo(p, H);
  }
  for (let gy = Math.ceil(bottom * 4) / 4; gy <= top; gy += 0.25) {
    const p = Math.round(sy(gy)) + 0.5;
    ctx.moveTo(0, p);
    ctx.lineTo(W, p);
  }
  ctx.stroke();

  // Road.
  const road = new Path2D();
  for (let px = 0; px <= W + 1; px++) {
    const x = camX + px / S;
    if (px === 0) road.moveTo(px, sy(roadY(w, x)));
    else road.lineTo(px, sy(roadY(w, x)));
  }
  const fill = new Path2D(road);
  fill.lineTo(W + 1, H);
  fill.lineTo(0, H);
  fill.closePath();
  ctx.fillStyle = ROAD_FILL;
  ctx.fill(fill);
  ctx.strokeStyle = "#263c50";
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke(road);

  // Paths since the start, sampled from the exact formulas.
  const step = 0.01;
  const samples: number[] = [];
  for (let s = x0; s < X; s += step) samples.push(s);
  samples.push(X);
  const paths = samples.map((s) => corners(w, s));
  ctx.lineCap = "round";
  ctx.strokeStyle = YELLOW;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  paths.forEach((cs, i) => (i ? ctx.lineTo(sx(cs[0][0]), sy(cs[0][1])) : ctx.moveTo(sx(cs[0][0]), sy(cs[0][1]))));
  ctx.stroke();
  // Any corner inside the road: red.
  ctx.strokeStyle = "#e0112b";
  ctx.lineWidth = 4;
  for (let j = 0; j < w.n; j++) {
    for (let i = 1; i < paths.length; i++) {
      const a = paths[i - 1][j];
      const b = paths[i][j];
      if (gap(w, a) < CLASH || gap(w, b) < CLASH) {
        ctx.beginPath();
        ctx.moveTo(sx(a[0]), sy(a[1]));
        ctx.lineTo(sx(b[0]), sy(b[1]));
        ctx.stroke();
      }
    }
  }
  // Axle path.
  ctx.strokeStyle = RED;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx(x0), sy(0));
  ctx.lineTo(sx(X), sy(0));
  ctx.stroke();

  // The wheel.
  const cs = corners(w, X);
  const body = new Path2D();
  cs.forEach(([x, y], i) => (i ? body.lineTo(sx(x), sy(y)) : body.moveTo(sx(x), sy(y))));
  body.closePath();
  ctx.fillStyle = "rgba(7, 71, 133, 0.14)";
  ctx.fill(body);
  ctx.strokeStyle = BLUE;
  ctx.lineWidth = 3;
  ctx.lineJoin = "miter";
  ctx.stroke(body);
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  for (const [x, y] of cs) {
    ctx.moveTo(sx(X), sy(0));
    ctx.lineTo(sx(x), sy(y));
  }
  ctx.stroke();
  ctx.globalAlpha = 1;
  if (cs.some((c) => gap(w, c) < CLASH)) {
    ctx.save();
    ctx.clip(fill);
    ctx.fillStyle = "rgba(224, 17, 43, 0.4)";
    ctx.fill(body);
    ctx.restore();
  }

  // Contact point: straight below the axle, where the road's tangent is the side's line.
  const { u } = local(w, X);
  const yc = -Math.cosh(u);
  const m = -Math.sinh(u);
  const dx = 0.55 / Math.sqrt(1 + m * m);
  ctx.strokeStyle = GREEN;
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(sx(X), sy(0));
  ctx.lineTo(sx(X), sy(yc));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(sx(X - dx), sy(yc - m * dx));
  ctx.lineTo(sx(X + dx), sy(yc + m * dx));
  ctx.stroke();

  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(sx(x), sy(y), r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };
  dot(X, yc, 5, GREEN);
  dot(cs[0][0], cs[0][1], 6, YELLOW);
  dot(X, 0, 6, RED);
}

export default function Interactive() {
  const [n, setN] = useState(4);
  const [travel, setTravel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [rolled, setRolled] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const w = useMemo(() => wheel(n), [n]);
  const maxTravel = ARCHES * w.period;
  const X = -w.L + travel;
  const { u } = local(w, X);
  const cs = corners(w, X);
  const cornerGap = gap(w, cs[0]);
  const clashing = cs.some((c) => gap(w, c) < CLASH);
  const fails = n === 3;
  const info = WHEELS[n];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    draw(canvas, w, travel);
  }, [w, travel]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ro = new ResizeObserver(() => draw(canvas, w, travel));
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [w, travel]);

  // Animation: constant forward speed of 0.8 units per second; loops back to the start.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (t: number) => {
      if (last !== null) {
        const d = Math.min(0.05, (t - last) / 1000) * 0.8;
        setTravel((x) => (x + d > maxTravel ? 0 : x + d));
        setRolled((r) => r + d);
      }
      last = t;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, maxTravel]);

  const chooseWheel = (k: number) => {
    setN(k);
    setTravel(0);
    setPrediction(null);
    setRolled(0);
  };
  const predict = (p: Prediction) => {
    setPrediction(p);
    setRolled(0);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  };

  const revealed = prediction !== null && rolled >= 1.5 * w.period;
  const level = !fails;
  const correct = prediction === "level";

  return (
    <LabCard
      stage={
        <>
          <Segmented
            label={LABEL.wheel}
            value={n}
            onChange={chooseWheel}
            options={[3, 4, 5, 6, 8].map((k) => ({ value: k, label: WHEELS[k].name }))}
          />
          <canvas
            ref={canvasRef}
            className="h-64 w-full rounded-xl border border-gray-200 sm:h-80"
            role="img"
            aria-label={LABEL.canvas(info.name, travel.toFixed(2), clashing)}
          />
          <div className="flex flex-wrap items-end gap-4">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="min-h-10 cursor-pointer rounded-lg bg-blue px-5 text-sm font-medium text-white hover:bg-blue/90"
            >
              {playing ? LABEL.pause : LABEL.play}
            </button>
            <Slider
              label={LABEL.position}
              min={0}
              max={Math.round(maxTravel * 100)}
              value={Math.round(travel * 100)}
              onChange={(v) => {
                setPlaying(false);
                setRolled((r) => r + Math.abs(v / 100 - travel));
                setTravel(v / 100);
              }}
              display={`${(((travel / w.period) * 360) / n).toFixed(0)}°`}
            />
          </div>
        </>
      }
      findings={
        <>
          <p className="text-2xl font-medium tracking-tight">{info.name}</p>
          {prediction === null ? (
            <div className="grid gap-2">
              <p className="text-sm">
                <strong>{LABEL.predictFirst}</strong> {LABEL.question}
              </p>
              <Segmented
                label={LABEL.prediction}
                value={prediction}
                onChange={predict}
                options={[
                  { value: "bob", label: LABEL.bob },
                  { value: "level", label: LABEL.level },
                ]}
              />
            </div>
          ) : revealed ? (
            <>
              <Pill tone={level ? "ok" : "warn"}>{level ? LABEL.smooth : LABEL.clash}</Pill>
              <p className="text-sm text-gray-600">
                {level ? (correct ? LABEL.youPredicted : LABEL.notPredicted) : ""}
                {info.explain(w.side.toFixed(3))}
              </p>
            </>
          ) : (
            <p className="text-sm text-gray-600">{LABEL.watch}</p>
          )}
          <StatGrid>
            <Stat label={LABEL.axleHeight} value="0.000" note={LABEL.axleHeightNote} />
            <Stat
              label={LABEL.axleAbove}
              value={Math.cosh(u).toFixed(3)}
              note={LABEL.axleAboveNote(w.circumradius.toFixed(3))}
            />
            <Stat
              label={LABEL.corner}
              value={(Math.abs(cornerGap) < 5e-4 ? 0 : cornerGap).toFixed(3)}
              warn={cornerGap < CLASH}
            />
            <Stat
              label={LABEL.turnRate}
              value={`${((turnRate(w, X) * 180) / Math.PI).toFixed(1)}°`}
              note={LABEL.turnRateNote}
            />
          </StatGrid>
          <p className="text-xs text-gray-500">{LABEL.footnote}</p>
        </>
      }
    />
  );
}
