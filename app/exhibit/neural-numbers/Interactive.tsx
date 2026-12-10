"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { LabCard, Pill, Segmented, Stat, StatGrid } from "@/components";
import {
  PRACTICE_STEPS,
  argmax,
  decodeDigits,
  evaluate,
  floats64,
  forward,
  neuronWeights,
  personalCopy,
  placement,
  practiceStep,
  type Dataset,
  type DigitsFile,
  type Learner,
  type Pixels,
  type Weights,
} from "./math";
import { LABEL } from "./strings";

const SIDE = 336;
const BRUSH = 20;
const DIR = "/exhibits/neural-numbers";

type Mode = "read" | "teach";
type Loaded = { base: Weights; data: Dataset; baseCorrect: number; challenges: number[] };

/** Loads the learned weights and the bundled digits once. */
function useModel() {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([fetch(`${DIR}/model.json`).then((r) => r.json()), fetch(`${DIR}/digits.json`).then((r) => r.json())])
      .then(([m, d]: [{ w1: string; b1: string; w2: string; b2: string }, DigitsFile]) => {
        const base: Weights = {
          w1: floats64(m.w1),
          b1: floats64(m.b1),
          w2: floats64(m.w2),
          b2: floats64(m.b2),
          classes: 10,
        };
        const data = decodeDigits(d);
        // Challenges: held-out digits the model gets wrong or nearly wrong, in their stored order.
        const challenges: number[] = [];
        for (let i = 0; i < data.testCount; i++) {
          const s = data.test(i);
          const p = forward(base, s.pixels).scores;
          const order = Array.from(p.keys()).sort((a, b) => p[b] - p[a]);
          if (order[0] !== s.label || p[order[0]] - p[order[1]] <= 0.15) challenges.push(i);
        }
        if (live) setLoaded({ base, data, baseCorrect: evaluate(base, data).correct, challenges });
      })
      .catch(() => live && setError(true));
    return () => {
      live = false;
    };
  }, []);
  return { loaded, error };
}

/** Paints 784 ink values (0–1) as dark ink on white, or a weight map in blue and red. */
function paint(canvas: HTMLCanvasElement | null, values: Float32Array, kind: "ink" | "weights") {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(28, 28);
  let max = 1e-9;
  if (kind === "weights") for (const v of values) max = Math.max(max, Math.abs(v));
  for (let i = 0; i < 784; i++) {
    let rgb: [number, number, number];
    if (kind === "ink") {
      const v = Math.round(255 * (1 - values[i]));
      rgb = [v, v, v];
    } else {
      const t = Math.min(1, Math.abs(values[i]) / max);
      const [r, g, b] = values[i] >= 0 ? [7, 71, 133] : [139, 0, 40];
      rgb = [255 + (r - 255) * t, 255 + (g - 255) * t, 255 + (b - 255) * t];
    }
    img.data.set([...rgb, 255], i * 4);
  }
  ctx.putImageData(img, 0, 0);
}

export default function Interactive() {
  const { loaded, error } = useModel();
  const [mode, setMode] = useState<Mode>("read");
  const [pixels, setPixels] = useState<Pixels | null>(null);
  const [challenge, setChallenge] = useState<{ index: number; label: number } | null>(null);
  const [guess, setGuess] = useState<number | null>(null);
  const [nextChallenge, setNextChallenge] = useState(0);
  const [neuron, setNeuron] = useState(0);
  const [learner, setLearner] = useState<Learner | null>(null);
  const [taught, setTaught] = useState(0);
  const [progress, setProgress] = useState<number | null>(null);
  const [digitsNow, setDigitsNow] = useState<number | null>(null);

  const visible = useRef<HTMLCanvasElement>(null);
  const ink = useRef<HTMLCanvasElement | null>(null);
  const small = useRef<HTMLCanvasElement | null>(null);
  const inputView = useRef<HTMLCanvasElement>(null);
  const weightView = useRef<HTMLCanvasElement>(null);
  const last = useRef<{ x: number; y: number } | null>(null);

  // The model that answers: the personal copy once it has been taught, otherwise the learned model.
  const active: Weights | null = learner && taught > 0 ? learner : (loaded?.base ?? null);
  const result = useMemo(
    () => (active && pixels ? forward(active, pixels) : null),
    // taught changes when the personal copy's weights change in place.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [active, pixels, taught],
  );

  const clearCanvas = useCallback(() => {
    const v = visible.current?.getContext("2d");
    if (v) {
      v.fillStyle = "#fff";
      v.fillRect(0, 0, SIDE, SIDE);
    }
    const k = ink.current?.getContext("2d");
    if (k) {
      k.fillStyle = "#000";
      k.fillRect(0, 0, SIDE, SIDE);
    }
  }, []);

  useEffect(() => {
    ink.current = document.createElement("canvas");
    ink.current.width = ink.current.height = SIDE;
    small.current = document.createElement("canvas");
    small.current.width = small.current.height = 28;
    clearCanvas();
  }, [clearCanvas]);

  const hiding = challenge !== null && guess === null;
  useEffect(() => {
    if (pixels) paint(inputView.current, pixels, "ink");
  }, [pixels, hiding]);
  useEffect(() => {
    if (active) paint(weightView.current, neuronWeights(active, neuron), "weights");
  }, [active, neuron, taught, pixels, hiding]);

  /** Prepares the drawing as the training images were prepared, then reads it. */
  const readDrawing = () => {
    const k = ink.current?.getContext("2d");
    const s = small.current?.getContext("2d");
    if (!k || !s || !small.current || !ink.current) return;
    const place = placement(k.getImageData(0, 0, SIDE, SIDE).data, SIDE);
    if (!place) return setPixels(null);
    s.fillStyle = "#000";
    s.fillRect(0, 0, 28, 28);
    s.imageSmoothingEnabled = true;
    s.imageSmoothingQuality = "high";
    s.drawImage(ink.current, place.x, place.y, SIDE * place.scale, SIDE * place.scale);
    const d = s.getImageData(0, 0, 28, 28).data;
    setPixels(Float32Array.from({ length: 784 }, (_, i) => d[4 * i] / 255));
  };

  const point = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * SIDE, y: ((e.clientY - r.top) / r.height) * SIDE };
  };
  const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
    for (const [c, color] of [
      [visible.current, "#1f2937"],
      [ink.current, "#fff"],
    ] as const) {
      const ctx = c?.getContext("2d");
      if (!ctx) continue;
      ctx.strokeStyle = color;
      ctx.lineWidth = BRUSH;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x + 0.01, to.y);
      ctx.stroke();
    }
  };
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    if (progress !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    if (challenge) {
      clearCanvas();
      setChallenge(null);
    }
    last.current = point(e);
    stroke(last.current, last.current);
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!last.current) return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  };
  const onUp = () => {
    if (!last.current) return;
    last.current = null;
    readDrawing();
  };

  const clear = () => {
    clearCanvas();
    setPixels(null);
    setChallenge(null);
  };

  const showChallenge = () => {
    if (!loaded) return;
    const index = loaded.challenges[nextChallenge % loaded.challenges.length];
    setNextChallenge((n) => n + 1);
    const s = loaded.data.test(index);
    clearCanvas();
    const v = visible.current?.getContext("2d");
    const tmp = document.createElement("canvas");
    tmp.width = tmp.height = 28;
    paint(tmp, s.pixels, "ink");
    if (v) {
      v.imageSmoothingEnabled = true;
      v.drawImage(tmp, 0, 0, SIDE, SIDE);
    }
    setPixels(s.pixels);
    setChallenge({ index, label: s.label });
    setGuess(null);
  };

  const teach = async () => {
    if (!loaded || !pixels) return;
    const m = learner ?? personalCopy(loaded.base);
    m.examples.push(pixels.slice());
    setLearner(m);
    for (let step = 0; step < PRACTICE_STEPS; step++) {
      practiceStep(m, loaded.data);
      if (step % 4 === 3) {
        setProgress(Math.round(((step + 1) / PRACTICE_STEPS) * 100));
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    setProgress(null);
    setTaught(m.examples.length);
    setDigitsNow(evaluate(m, loaded.data).correct);
    clear();
  };
  const resetTeaching = () => {
    setLearner(null);
    setTaught(0);
    setDigitsNow(null);
  };

  if (error) return <p className="text-red">{LABEL.loadError}</p>;

  const scores = result?.scores;
  const top = scores ? argmax(scores) : null;
  const answerName = (k: number) => (k === 10 ? LABEL.star : String(k));

  return (
    <LabCard
      stage={
        <>
          <Segmented
            label={LABEL.mode}
            value={mode}
            onChange={(m) => {
              setMode(m);
              clear();
            }}
            options={[
              { value: "read", label: LABEL.read },
              { value: "teach", label: LABEL.teach },
            ]}
          />
          {mode === "teach" && <p className="text-sm text-gray-600">{LABEL.teachIntro}</p>}
          <div className="relative mx-auto w-full max-w-sm">
            <canvas
              ref={visible}
              width={SIDE}
              height={SIDE}
              className="aspect-square w-full cursor-crosshair touch-none rounded-xl border border-gray-200 bg-white"
              aria-label={LABEL.canvas}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            />
            {!pixels && (
              <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-gray-400">
                {mode === "read" ? LABEL.drawPrompt : LABEL.drawSymbol}
              </p>
            )}
          </div>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={clear}
              className="min-h-10 cursor-pointer rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-600 hover:text-blue"
            >
              {LABEL.clear}
            </button>
            {mode === "read" ? (
              <button
                type="button"
                onClick={showChallenge}
                disabled={!loaded}
                className="min-h-10 cursor-pointer rounded-lg bg-blue px-4 text-sm font-medium text-white hover:bg-blue/90 disabled:opacity-40"
              >
                {LABEL.example}
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={teach}
                  disabled={!loaded || !pixels || progress !== null}
                  className="min-h-10 cursor-pointer rounded-lg bg-blue px-4 text-sm font-medium text-white hover:bg-blue/90 disabled:opacity-40"
                >
                  {progress !== null ? LABEL.teaching(progress) : LABEL.teachButton}
                </button>
                {taught > 0 && (
                  <button
                    type="button"
                    onClick={resetTeaching}
                    className="min-h-10 cursor-pointer rounded-lg px-2 text-sm font-medium text-blue"
                  >
                    {LABEL.reset}
                  </button>
                )}
              </>
            )}
          </div>
          {mode === "teach" && taught > 0 && loaded && (
            <div className="grid gap-1 rounded-xl bg-gray-50 p-4 text-sm text-gray-600">
              <p>
                <strong>{LABEL.taught(taught)}.</strong> {LABEL.testIt}
              </p>
              {digitsNow !== null && <p>{LABEL.digitsCheck(digitsNow, loaded.baseCorrect, loaded.data.testCount)}</p>}
            </div>
          )}
        </>
      }
      findings={
        !loaded ? (
          <p className="text-sm text-gray-600">{LABEL.loading}</p>
        ) : (
          <>
            {hiding && challenge ? (
              <div className="grid gap-2">
                <p className="text-sm">
                  <strong>{LABEL.predictFirst}</strong> {LABEL.whatDigit}
                </p>
                <Segmented
                  label={LABEL.yourReading}
                  value={guess}
                  onChange={setGuess}
                  options={Array.from({ length: 10 }, (_, k) => ({ value: k, label: String(k) }))}
                />
              </div>
            ) : (
              scores &&
              top !== null && (
                <>
                  <p className="flex items-baseline gap-3">
                    <span className="text-5xl font-medium tracking-tight">{answerName(top)}</span>
                    <span className="text-sm text-gray-500">
                      {LABEL.score} {(scores[top] * 100).toFixed(1)}%
                    </span>
                  </p>
                  {challenge && (
                    <>
                      <Pill tone={top === challenge.label ? "ok" : "warn"}>{LABEL.recorded(challenge.label)}</Pill>
                      <p className="text-sm text-gray-600">
                        {LABEL.modelSays(answerName(top), `${(scores[top] * 100).toFixed(1)}%`)}{" "}
                        {top !== challenge.label ? LABEL.surprise : guess === top ? LABEL.agree : LABEL.closeCall}
                      </p>
                    </>
                  )}
                </>
              )
            )}
            {scores && !hiding && (
              <div className="grid gap-1.5">
                <p className="text-2xs font-medium tracking-widest text-gray-500 uppercase">{LABEL.scores}</p>
                {Array.from(scores).map((p, k) => (
                  <div key={k} className="flex items-center gap-2 text-sm tabular-nums">
                    <span className="w-4 text-right font-medium">{answerName(k)}</span>
                    <span className="h-3 flex-1 overflow-hidden rounded-full bg-gray-100">
                      <span
                        className={`block h-full rounded-full ${k === top ? "bg-green" : "bg-blue/40"}`}
                        style={{ width: `${Math.max(0.5, p * 100)}%` }}
                      />
                    </span>
                    <span className="w-12 text-right text-xs text-gray-500">{(p * 100).toFixed(1)}%</span>
                  </div>
                ))}
                <p className="text-xs text-gray-500">{LABEL.scoresNote}</p>
              </div>
            )}
            {result && !hiding && (
              <div className="grid gap-3 border-t border-gray-200 pt-4">
                <div className="flex items-center gap-4">
                  <canvas
                    ref={inputView}
                    width={28}
                    height={28}
                    className="size-20 rounded border border-gray-200"
                    style={{ imageRendering: "pixelated" }}
                    aria-hidden="true"
                  />
                  <p className="text-xs text-gray-500">{LABEL.input}</p>
                </div>
                <p className="text-2xs font-medium tracking-widest text-gray-500 uppercase">{LABEL.hidden}</p>
                <div className="grid grid-cols-8 gap-1" role="group" aria-label={LABEL.hiddenNote}>
                  {Array.from(result.hidden).map((h, j) => {
                    const maxH = Math.max(...result.hidden, 1e-6);
                    return (
                      <button
                        key={j}
                        type="button"
                        aria-pressed={neuron === j}
                        aria-label={LABEL.neuron(j, h.toFixed(2))}
                        onClick={() => setNeuron(j)}
                        className={`relative h-10 cursor-pointer overflow-hidden rounded border ${
                          neuron === j ? "border-yellow" : "border-gray-200"
                        }`}
                      >
                        <span
                          className="absolute inset-x-0 bottom-0 bg-blue"
                          style={{ height: `${(h / maxH) * 100}%` }}
                        />
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-start gap-4">
                  <canvas
                    ref={weightView}
                    width={28}
                    height={28}
                    className="size-24 shrink-0 rounded border border-gray-200"
                    style={{ imageRendering: "pixelated" }}
                    role="img"
                    aria-label={LABEL.neuronAria(neuron)}
                  />
                  <div className="grid gap-1 text-sm">
                    <p className="font-medium">{LABEL.neuron(neuron, result.hidden[neuron].toFixed(2))}</p>
                    <p className="text-xs text-gray-500">{LABEL.neuronNote}</p>
                  </div>
                </div>
              </div>
            )}
            {!result && (
              <StatGrid>
                <Stat label={LABEL.stats.trained} value={LABEL.stats.trainedValue} />
                <Stat label={LABEL.stats.test} value={`${loaded.baseCorrect} / ${loaded.data.testCount}`} />
                <Stat label={LABEL.stats.weights} value="25,450" note="784 × 32 + 32 + 32 × 10 + 10" />
              </StatGrid>
            )}
            <p className="text-xs text-gray-500">{LABEL.local}</p>
          </>
        )
      }
    />
  );
}
