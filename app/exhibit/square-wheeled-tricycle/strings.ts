/* Square-Wheeled Tricycle: visitor-facing words used by the interactive, kept apart for translation. */

export const WHEELS: Record<number, { name: string; explain: (side: string) => string }> = {
  3: {
    name: "Triangle",
    explain: () =>
      "The arches for a triangle are so steep that each corner swings into the side of the next arch, up to about 0.095 units deep, just after it leaves a dip. The red marks show where. This road cannot carry this wheel.",
  },
  4: {
    name: "Square",
    explain: (side) =>
      `Each side is ${side} long and lies flat along one arch of exactly the same length. The axle stays level, and each corner touches the road only at the bottom of a dip.`,
  },
  5: {
    name: "Pentagon",
    explain: (side) =>
      `Shorter sides need shorter, flatter arches: each one is ${side} long. The axle still stays level.`,
  },
  6: {
    name: "Hexagon",
    explain: (side) => `Six sides of length ${side}, six arches per turn. Level again.`,
  },
  8: {
    name: "Octagon",
    explain: (side) =>
      `With eight sides of length ${side}, the arches are nearly flat. The more sides, the more the wheel and road look like a circle on a flat floor.`,
  },
};

export const LABEL = {
  wheel: "Wheel shape",
  prediction: "Your prediction",
  bob: "Bob up and down",
  level: "Stay level",
  play: "Roll",
  pause: "Pause",
  position: "Roll along the road",
  predictFirst: "Predict first:",
  question: "as this wheel rolls along the road, will its axle bob up and down or stay level?",
  watch: "Watch the red axle path while the wheel rolls…",
  youPredicted: "You predicted it. ",
  notPredicted: "Not what you predicted. ",
  smooth: "Axle stays level",
  clash: "A corner digs into the road",
  axleHeight: "Axle height",
  axleHeightNote: "never changes",
  axleAbove: "Axle above road",
  axleAboveNote: (max: string) => `between 1 and ${max}`,
  corner: "Yellow corner above road",
  turnRate: "Turn per unit forward",
  turnRateNote: "fastest in a dip",
  footnote:
    "Units: the distance from the axle to the middle of a side is 1. Every number here is calculated from the road y = −cosh(x).",
  canvas: (name: string, x: string, clash: boolean) =>
    `A ${name.toLowerCase()} wheel on a road of upside-down catenary arches, ${x} units along. ${
      clash ? "A corner is cutting into the road." : "The axle is level."
    }`,
};
