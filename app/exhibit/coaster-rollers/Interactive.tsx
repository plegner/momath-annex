"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { LabCard, Pill, Segmented, Slider, Stat, StatGrid } from "@/components";
import {
  WIDTH_MM,
  heightAt,
  heightProfile,
  lowestAt,
  perimeter,
  rotate,
  shapePoints,
  toPath,
  type ShapeId,
} from "./math";
import { SHAPES } from "./strings";

const FLOOR = 250;
const SCALE = 2.5; // px per mm
const ROLLERS = [150, 300, 450];
const LEVEL_TOLERANCE_MM = 0.01;

type Prediction = "level" | "bob";

export default function Interactive() {
  const [shape, setShape] = useState<ShapeId>("triangle");
  const [angle, setAngle] = useState(0); // degrees
  const [playing, setPlaying] = useState(false);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [turned, setTurned] = useState(0); // degrees turned since the last prediction or shape change

  const pts = useMemo(() => shapePoints(shape), [shape]);
  const profile = useMemo(() => heightProfile(pts, 1), [pts]);
  const minH = Math.min(...profile);
  const maxH = Math.max(...profile);
  const constant = maxH - minH < LEVEL_TOLERANCE_MM;
  const rad = (angle * Math.PI) / 180;
  const h = heightAt(pts, rad);
  const lo = lowestAt(pts, rad);
  const per = perimeter(pts);

  // Animation: turn the rollers at 60°/s. Starts paused for reduced motion.
  const last = useRef<number | null>(null);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = (t: number) => {
      if (last.current !== null) {
        const d = Math.min(0.05, (t - last.current) / 1000) * 60;
        setAngle((a) => (a + d) % 360);
        setTurned((x) => x + d);
      }
      last.current = t;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      last.current = null;
    };
  }, [playing]);

  const chooseShape = (s: ShapeId) => {
    setShape(s);
    setPrediction(null);
    setTurned(0);
  };
  const predict = (p: Prediction) => {
    setPrediction(p);
    setTurned(0);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(true);
  };

  const info = SHAPES[shape];
  const revealed = prediction !== null && turned >= 120;
  const correct = prediction === (constant ? "level" : "bob");
  const boardBottom = FLOOR - h * SCALE;
  const levelLine = FLOOR - WIDTH_MM * SCALE;

  // Graph of board height through a full turn.
  const gy = (mm: number) => 110 - ((mm - 30) / 30) * 100;
  const graph = profile.map((v, i) => `${i ? "L" : "M"}${(i / 360) * 600} ${gy(v).toFixed(2)}`).join("");

  return (
    <LabCard
      stage={
        <>
          <Segmented
            label="Roller shape"
            value={shape}
            onChange={chooseShape}
            options={(Object.keys(SHAPES) as ShapeId[]).map((id) => ({
              value: id,
              label: SHAPES[id].name,
            }))}
          />
          <div className="rounded-xl border border-line bg-gradient-to-br from-paper to-blue-50">
            <svg
              viewBox="0 0 600 290"
              className="block w-full"
              role="img"
              aria-label={`Three ${info.name.toLowerCase()} rollers turned ${Math.round(angle)} degrees, holding a board ${h.toFixed(1)} millimetres above the floor`}
            >
              <line x1="20" x2="535" y1={levelLine} y2={levelLine} stroke="#74808a" strokeDasharray="3 6" />
              <text x="580" y={levelLine + 4} fontSize="11" fill="#74808a" textAnchor="end">
                40 mm
              </text>
              <rect x="50" y={boardBottom - 14} width="480" height="14" rx="3" fill="#8b0028" />
              {ROLLERS.map((cx) => {
                const r = rotate(pts, rad);
                const oy = FLOOR + lo * SCALE;
                const mark = r[0];
                return (
                  <g key={cx}>
                    <path
                      d={toPath(r, cx, oy, SCALE)}
                      fill="rgb(7 71 133 / 0.14)"
                      stroke="#074785"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <circle
                      cx={cx + mark[0] * SCALE}
                      cy={oy - mark[1] * SCALE}
                      r="4.5"
                      fill="#d69a11"
                      stroke="#fff"
                      strokeWidth="1.5"
                    />
                  </g>
                );
              })}
              <rect x="0" y={FLOOR} width="600" height="40" fill="#d5e0e9" />
              <line x1="0" x2="600" y1={FLOOR} y2={FLOOR} stroke="#263c50" strokeWidth="2.5" />
            </svg>
          </div>
          <div className="flex flex-wrap items-end gap-4">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="min-h-10 cursor-pointer rounded-lg bg-blue px-5 text-sm font-medium text-white hover:bg-blue-700"
            >
              {playing ? "Pause" : "Play"}
            </button>
            <Slider
              label="Turn the rollers"
              min={0}
              max={359}
              value={Math.round(angle)}
              onChange={(v) => {
                setPlaying(false);
                setTurned((x) => x + Math.abs(v - angle));
                setAngle(v);
              }}
              display={`${Math.round(angle)}°`}
            />
          </div>
          <div>
            <svg
              viewBox="0 0 600 120"
              className="block w-full rounded-lg border border-line bg-paper"
              role="img"
              aria-label={`Graph of board height: between ${minH.toFixed(1)} and ${maxH.toFixed(1)} millimetres`}
            >
              <line x1="0" x2="600" y1={gy(40)} y2={gy(40)} stroke="#dce4e9" />
              <path d={graph} fill="none" stroke="#8b0028" strokeWidth="2.5" />
              <line
                x1={(angle / 360) * 600}
                x2={(angle / 360) * 600}
                y1="0"
                y2="120"
                stroke="#074785"
                strokeDasharray="4 4"
              />
              <circle cx={(angle / 360) * 600} cy={gy(h)} r="5" fill="#074785" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>
        </>
      }
      findings={
        <>
          <p className="m-0 text-2xl font-medium tracking-tight text-[#263c50]">{info.name}</p>
          {prediction === null ? (
            <div className="grid gap-2">
              <p className="m-0 text-sm text-ink">
                <strong className="font-medium">Predict first:</strong> as these rollers turn, will the board rise and
                fall, or stay level?
              </p>
              <Segmented
                label="Your prediction"
                value={prediction}
                onChange={predict}
                options={[
                  { value: "bob", label: "Rise and fall" },
                  { value: "level", label: "Stay level" },
                ]}
              />
            </div>
          ) : revealed ? (
            <>
              <Pill tone={constant ? "ok" : "warn"}>
                {constant ? "Stays level" : `Bobs by ${(maxH - minH).toFixed(1)} mm`}
              </Pill>
              <p className="m-0 text-sm text-ink-2">
                {correct ? "You predicted it. " : "Not what you predicted. "}
                {info.explain}
              </p>
            </>
          ) : (
            <p className="m-0 text-sm text-ink-2">Watch the board while the rollers turn…</p>
          )}
          <StatGrid>
            <Stat label="Gap now" value={`${h.toFixed(2)} mm`} warn={!constant} />
            <Stat
              label="Range in a full turn"
              value={`${(maxH - minH).toFixed(2)} mm`}
              note={`${minH.toFixed(1)} to ${maxH.toFixed(1)} mm`}
            />
            <Stat label="Perimeter" value={`${per.toFixed(1)} mm`} />
            <Stat
              label={<span className="normal-case">π × 40 mm</span>}
              value={`${(Math.PI * WIDTH_MM).toFixed(1)} mm`}
              note={constant ? "the same: see Barbier" : "different"}
            />
          </StatGrid>
          <p className="m-0 text-xs text-ink-3">
            Measured from the drawn shape at 1° steps. Here the rollers turn in place; in the exhibit they roll along
            under the ride.
          </p>
        </>
      }
    />
  );
}
