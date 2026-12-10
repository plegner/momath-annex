/* Coaster Rollers: visitor-facing words used by the interactive, kept apart for translation. */
import type { ShapeId } from "./math";

export const SHAPES: Record<ShapeId, { name: string; explain: string }> = {
  triangle: {
    name: "Triangle",
    explain:
      "A corner pushes the board up, then a flat side lets it drop. The gap changes between 34.6 mm and 40 mm.",
  },
  square: {
    name: "Square",
    explain: "Corner to corner is about 41% longer than side to side, so the board climbs and falls four times a turn.",
  },
  reuleaux3: {
    name: "Reuleaux triangle",
    explain:
      "Each curved side is an arc centred on the opposite corner, so corner to arc is always 40 mm. The gap never changes.",
  },
  reuleaux5: {
    name: "Reuleaux pentagon",
    explain: "Five arcs, each centred on an opposite corner: another shape of constant width 40 mm.",
  },
  circle: {
    name: "Circle",
    explain: "The familiar answer: every diameter is 40 mm. But it is not the only one.",
  },
};
