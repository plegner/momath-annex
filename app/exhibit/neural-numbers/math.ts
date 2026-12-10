/*
 * Neural Numbers: one inspectable 784 → 32 ReLU → 10 softmax network.
 * Pure mathematics: no React, no visitor-facing text.
 *
 * Ported from the Digital MoMath concept preview (neural-engine.js, v15). The trained weights,
 * the 2,400 rehearsal digits and the 400 held-out test digits come from that preview; see
 * public/exhibits/neural-numbers/LICENSES.txt. Weights are stored input-major: w1[i * H + j] links
 * pixel i to hidden neuron j, and w2[j * C + k] links neuron j to answer k.
 */

export const N = 784;
export const HIDDEN = 32;

export type Pixels = Float32Array;

/* ---------- Data ---------- */

export function bytes64(s: string): Uint8Array {
  const raw = atob(s);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export function floats64(s: string): Float32Array {
  const a = bytes64(s);
  const view = new DataView(a.buffer, a.byteOffset, a.byteLength);
  return Float32Array.from({ length: a.byteLength / 4 }, (_, i) => view.getFloat32(i * 4, true));
}

export type DigitsFile = {
  encoding: "zero-run-u8-v1";
  trainCount: number;
  testCount: number;
  pixels: string;
  labels: string;
  gallery: number[][];
};

export type Dataset = {
  trainCount: number;
  testCount: number;
  train: (i: number) => { pixels: Pixels; label: number };
  test: (i: number) => { pixels: Pixels; label: number };
};

/** Unpacks the run-length-encoded images: a 0 byte is followed by a count of zero pixels. */
export function decodeDigits(file: DigitsFile): Dataset {
  const packed = bytes64(file.pixels);
  const total = file.trainCount + file.testCount;
  const pixels = new Uint8Array(total * N);
  let p = 0;
  for (let i = 0; i < packed.length; i++) {
    if (packed[i] === 0) p += packed[++i];
    else pixels[p++] = packed[i];
  }
  if (p !== pixels.length) throw new Error("Incomplete image data.");
  const labels = bytes64(file.labels);
  const sample = (offset: number) => (i: number) => {
    const start = (offset + i) * N;
    return { pixels: Float32Array.from(pixels.subarray(start, start + N), (v) => v / 255), label: labels[offset + i] };
  };
  return { trainCount: file.trainCount, testCount: file.testCount, train: sample(0), test: sample(file.trainCount) };
}

/* ---------- The network ---------- */

export type Weights = { w1: Float32Array; b1: Float32Array; w2: Float32Array; b2: Float32Array; classes: number };

export function softmax(z: Float32Array): Float32Array {
  let max = -Infinity;
  for (const v of z) max = Math.max(max, v);
  const p = Float32Array.from(z, (v) => Math.exp(v - max));
  let sum = 0;
  for (const v of p) sum += v;
  for (let i = 0; i < p.length; i++) p[i] /= sum;
  return p;
}

export function argmax(a: ArrayLike<number>): number {
  let k = 0;
  for (let i = 1; i < a.length; i++) if (a[i] > a[k]) k = i;
  return k;
}

/** h = ReLU(W₁x + b₁), z = W₂h + b₂, p = Softmax(z). */
export function forward(w: Weights, x: Pixels) {
  const H = w.b1.length;
  const C = w.classes;
  const hidden = new Float32Array(H);
  const logits = new Float32Array(C);
  for (let j = 0; j < H; j++) {
    let v = w.b1[j];
    for (let i = 0; i < N; i++) if (x[i]) v += x[i] * w.w1[i * H + j];
    hidden[j] = Math.max(0, v);
  }
  for (let k = 0; k < C; k++) {
    let v = w.b2[k];
    for (let j = 0; j < H; j++) v += hidden[j] * w.w2[j * C + k];
    logits[k] = v;
  }
  return { hidden, logits, scores: softmax(logits) };
}

/** One neuron's 784 pixel weights, as a 28 × 28 map. */
export function neuronWeights(w: Weights, j: number): Float32Array {
  const H = w.b1.length;
  return Float32Array.from({ length: N }, (_, i) => w.w1[i * H + j]);
}

/** How many of the held-out test digits the model reads correctly. */
export function evaluate(w: Weights, data: Dataset): { correct: number; total: number } {
  let correct = 0;
  for (let i = 0; i < data.testCount; i++) {
    const s = data.test(i);
    if (argmax(forward(w, s.pixels).scores.subarray(0, 10)) === s.label) correct++;
  }
  return { correct, total: data.testCount };
}

/* ---------- Teaching a new symbol: a real eleventh output, trained by gradient descent ---------- */

/** Deterministic random numbers (mulberry32), so a teaching session can be repeated. */
export function random(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    let t = (state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Learner = Weights & {
  vw1: Float32Array;
  vb1: Float32Array;
  vw2: Float32Array;
  vb2: Float32Array;
  rand: () => number;
  examples: Pixels[];
};

/** A personal copy of the model with an eleventh answer, starting with zero weights and offset −4. */
export function personalCopy(base: Weights): Learner {
  const H = base.b1.length;
  const w2 = new Float32Array(H * 11);
  for (let j = 0; j < H; j++) for (let k = 0; k < 10; k++) w2[j * 11 + k] = base.w2[j * 10 + k];
  const b2 = new Float32Array(11);
  b2.set(base.b2);
  b2[10] = -4;
  return {
    w1: base.w1.slice(),
    b1: base.b1.slice(),
    w2,
    b2,
    classes: 11,
    vw1: new Float32Array(base.w1.length),
    vb1: new Float32Array(H),
    vw2: new Float32Array(H * 11),
    vb2: new Float32Array(11),
    rand: random(260317),
    examples: [],
  };
}

const LEARNING_RATE = 0.03;
const HIDDEN_RATE_SCALE = 0.18;

/** One step of gradient descent with momentum 0.8 on a batch of labelled pictures (softmax cross-entropy). */
export function trainStep(m: Learner, samples: { pixels: Pixels; label: number }[]): number {
  const H = m.b1.length;
  const C = m.classes;
  const gw1 = new Float32Array(m.w1.length);
  const gb1 = new Float32Array(H);
  const gw2 = new Float32Array(m.w2.length);
  const gb2 = new Float32Array(C);
  let loss = 0;
  for (const { pixels: x, label } of samples) {
    const { scores, hidden } = forward(m, x);
    loss -= Math.log(Math.max(1e-12, scores[label]));
    scores[label] -= 1; // ∂L/∂z = p − target
    for (let k = 0; k < C; k++) {
      gb2[k] += scores[k];
      for (let j = 0; j < H; j++) gw2[j * C + k] += hidden[j] * scores[k];
    }
    for (let j = 0; j < H; j++) {
      if (hidden[j] === 0) continue;
      let delta = 0;
      for (let k = 0; k < C; k++) delta += m.w2[j * C + k] * scores[k];
      gb1[j] += delta;
      for (let i = 0; i < N; i++) if (x[i]) gw1[i * H + j] += x[i] * delta;
    }
  }
  const rate = LEARNING_RATE / samples.length;
  const update = (w: Float32Array, v: Float32Array, g: Float32Array, scale: number) => {
    for (let i = 0; i < w.length; i++) {
      v[i] = 0.8 * v[i] + rate * scale * g[i];
      w[i] -= v[i]; // W_new = W_old − η ∇L
    }
  };
  update(m.w1, m.vw1, gw1, HIDDEN_RATE_SCALE);
  update(m.b1, m.vb1, gb1, HIDDEN_RATE_SCALE);
  update(m.w2, m.vw2, gw2, 1);
  update(m.b2, m.vb2, gb2, 1);
  return loss / samples.length;
}

/** Turn, scale and shift a 28 × 28 picture (bilinear), for small practice variants of a drawing. */
export function transform(pixels: Pixels, angleDeg: number, scale: number, dx: number, dy: number): Pixels {
  const out = new Float32Array(N);
  const a = (angleDeg * Math.PI) / 180;
  const c = Math.cos(a);
  const s = Math.sin(a);
  const ink = (x: number, y: number) => (x < 0 || y < 0 || x >= 28 || y >= 28 ? 0 : pixels[y * 28 + x]);
  for (let y = 0; y < 28; y++)
    for (let x = 0; x < 28; x++) {
      const px = x - 13.5 - dx;
      const py = y - 13.5 - dy;
      const u = (c * px + s * py) / scale + 13.5;
      const v = (-s * px + c * py) / scale + 13.5;
      const ix = Math.floor(u);
      const iy = Math.floor(v);
      const fx = u - ix;
      const fy = v - iy;
      out[y * 28 + x] = Math.max(
        0,
        Math.min(
          1,
          ink(ix, iy) * (1 - fx) * (1 - fy) +
            ink(ix + 1, iy) * fx * (1 - fy) +
            ink(ix, iy + 1) * (1 - fx) * fy +
            ink(ix + 1, iy + 1) * fx * fy,
        ),
      );
    }
  return out;
}

/**
 * Practice after a new drawing: each step mixes 8 symbol pictures (the drawings plus small turned,
 * scaled and shifted variants) with 24 digit pictures from the rehearsal set, so the digits are not
 * forgotten. The 400 test digits are never used.
 */
export function practiceStep(m: Learner, data: Dataset): number {
  const samples: { pixels: Pixels; label: number }[] = [];
  for (let j = 0; j < 8; j++) {
    const raw = m.examples[Math.floor(m.rand() * m.examples.length)];
    const x =
      j > 1
        ? transform(raw, (m.rand() - 0.5) * 16, 0.92 + 0.16 * m.rand(), (m.rand() - 0.5) * 1.4, (m.rand() - 0.5) * 1.4)
        : raw;
    samples.push({ pixels: x, label: 10 });
  }
  for (let j = 0; j < 24; j++) samples.push(data.train(Math.floor(m.rand() * data.trainCount)));
  return trainStep(m, samples);
}

export const PRACTICE_STEPS = 48;

/* ---------- Preparing a drawing ---------- */

/**
 * Turns a square ink image (values 0–255, side `size`) into the model's 28 × 28 input, as the
 * training pictures were made: scale the ink's bounding box to fit 20 × 20, then put its centre of
 * mass at the middle. Returns where to draw the image on a 28 × 28 canvas.
 */
export function placement(ink: Uint8ClampedArray, size: number): { x: number; y: number; scale: number } | null {
  let left = size;
  let right = -1;
  let top = size;
  let bottom = -1;
  let mass = 0;
  let cx = 0;
  let cy = 0;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const v = ink[(y * size + x) * 4];
      if (v > 16) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      mass += v;
      cx += x * v;
      cy += y * v;
    }
  if (right < left || !mass) return null;
  const scale = 20 / Math.max(right - left + 1, bottom - top + 1);
  return { x: 14 - (cx / mass) * scale, y: 14 - (cy / mass) * scale, scale };
}
