/* Global Golf: visitor-facing words used by the game, kept apart for translation. {name} is filled in at run time. */

export const COMPASS = [
  "N",
  "NNE",
  "NE",
  "ENE",
  "E",
  "ESE",
  "SE",
  "SSE",
  "S",
  "SSW",
  "SW",
  "WSW",
  "W",
  "WNW",
  "NW",
  "NNW",
];

export const T = {
  holeTitle: "Hole {n}: {from} to {to}",
  ready: "Aim, choose a distance, then swing. The ball flies straight ahead on the globe.",
  flying: "The ball is in the air…",
  missed: "The ball landed {km} km from the hole. Swing again from where it lies.",
  missedPreview: "The ball landed {km} km from the hole. A grey preview now shows where your next swing would land.",
  holed1: "A hole in one!",
  holedN: "In the hole in {strokes} strokes.",
  complete: "Course complete: {total} strokes over nine holes. Every path you hit was a straight line on the globe.",
  predictTitle: "Predict first: which way is Beijing?",
  predictBody:
    "Beijing and New York sit at almost the same latitude, so on the flat map Beijing looks due west. Which way would you aim?",
  predictAfter: {
    270: "You aimed due west. Swing and watch: on the globe the ball flies straight, but it doesn't stay on New York's latitude.",
    0: "You aimed due north, over the Arctic. Swing and watch both pictures.",
    90: "You aimed due east. Swing and watch where a straight path on the globe takes you.",
  } as Record<number, string>,
};

export function fmt(s: string, v: Record<string, string | number>): string {
  return s.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null ? String(v[k]) : m));
}

export const compassName = (deg: number) => COMPASS[Math.round(deg / 22.5) % 16];
