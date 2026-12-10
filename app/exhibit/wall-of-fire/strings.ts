/* The Wall of Fire: visitor-facing words used by the interactive, kept apart for translation.
 * Wording follows the Digital MoMath concept preview (v32). */
import type { ShapeKind, SolidId } from "./math";

export const SOLIDS: Record<SolidId, { name: string; blurb: string }> = {
  cube: { name: "Cube", blurb: "Six square faces. More surprises inside." },
  tetrahedron: { name: "Tetrahedron", blurb: "Four triangles can hide a square." },
  dodecahedron: { name: "Dodecahedron", blurb: "Twelve pentagons. A whole collection of hidden shapes." },
  cylinder: { name: "Cylinder", blurb: "A curved side, two flat ends, and a change of perspective." },
  cone: { name: "Cone", blurb: "One solid introduces the family of conic sections." },
};

export const PRESET_TEXT: Record<string, { label: string; hint: string; why: string; note?: string }> = {
  "cube-square": {
    label: "Square",
    hint: "Keep the laser parallel to one square face, then move it into the cube.",
    why: "A cut parallel to a face meets four side faces at right angles, with four equal edges.",
  },
  "cube-rectangle": {
    label: "Rectangle",
    hint: "Keep the plane parallel to a set of vertical edges. Turn it diagonally across the cube.",
    why: "This diagonal cut is wider than it is tall, while all four corners stay right angles. A square also counts as a rectangle.",
  },
  "cube-triangle": {
    label: "Irregular triangle",
    hint: "Aim toward one corner and move the plane close to it. Tilt unevenly in the two directions.",
    why: "Near a vertex, the plane crosses just three faces. Unequal tilts make the three side lengths unequal.",
  },
  "cube-equilateral": {
    label: "Equilateral triangle",
    hint: "Aim straight toward a corner along the cube’s body diagonal. Slice near that corner.",
    why: "The three faces meeting at this corner are treated symmetrically, so the three sides have equal lengths.",
  },
  "cube-pentagon": {
    label: "Pentagon",
    hint: "Tilt equally toward two neighbouring sides of the cube, then slide the plane until five sides remain. Look for two matching halves.",
    why: "This cut treats two directions equally, so reflecting across its middle swaps matching sides. It has mirror symmetry, but its sides are not all equal. A cube’s pentagonal slice cannot be regular: at least two of its sides lie in parallel faces.",
  },
  "cube-hexagon": {
    label: "Regular hexagon",
    hint: "Aim along a body diagonal and put the plane through the centre. It should meet six edge midpoints.",
    why: "The central plane perpendicular to a body diagonal meets six edge midpoints, producing six equal sides and six equal angles.",
  },
  "tetrahedron-triangle": {
    label: "Triangle",
    hint: "Make the cutting plane parallel to one triangular face.",
    why: "A plane parallel to a face cuts a smaller, similar triangle from the tetrahedron.",
  },
  "tetrahedron-rectangle": {
    label: "Rectangle",
    hint: "Begin with the square cut, then slide the plane without tilting it.",
    why: "These cuts keep four right angles. Moving away from the middle changes the two pairs of side lengths.",
  },
  "tetrahedron-square": {
    label: "Square",
    hint: "Look for a plane halfway between two opposite edges. It passes through four edge midpoints.",
    why: "The four edge midpoints lie in one plane and form a square, even though every face of the solid is a triangle.",
  },
  "dodecahedron-triangle": {
    label: "Triangle",
    hint: "Move an oblique plane close to a vertex, where three faces meet.",
    why: "A small enough cut near a vertex crosses three faces, so it has three sides.",
  },
  "dodecahedron-equilateral": {
    label: "Equilateral triangle",
    hint: "Aim from the centre toward a vertex, then slide the plane out toward that vertex.",
    why: "The threefold symmetry around this vertex gives an equilateral triangular slice.",
  },
  "dodecahedron-rectangle": {
    label: "Rectangle",
    hint: "Start with the square slice, then move the plane a little farther toward the outside.",
    why: "The four cut edges remain perpendicular in pairs, while opposite side lengths change together.",
  },
  "dodecahedron-square": {
    label: "Square",
    hint: "Keep the plane level and move it away from the centre until it passes through four vertices.",
    why: "Four vertices of this dodecahedron form a square in the same plane. The faces between them give its four straight sides.",
  },
  "dodecahedron-pentagon": {
    label: "Pentagon",
    hint: "Make the plane parallel to one pentagonal face, and place it partway inside the solid.",
    why: "Fivefold symmetry produces a regular pentagon. Farther inward, more faces enter the slice.",
  },
  "dodecahedron-hexagon": {
    label: "Hexagon",
    hint: "Aim along the line from one vertex through the centre to the opposite vertex, then cut through the centre.",
    why: "This central slice meets six faces. In this symmetric position, its six sides and angles are equal.",
  },
  "dodecahedron-decagon": {
    label: "Decagon",
    hint: "Keep the plane parallel to two opposite pentagonal faces and move it exactly to the centre.",
    why: "The central plane misses the two parallel end faces but crosses the other ten, making a regular decagon.",
  },
  "cylinder-circle": {
    label: "Circle",
    hint: "Keep the plane perpendicular to the cylinder’s long axis.",
    why: "A perpendicular slice has the same circular outline as either end of the cylinder.",
  },
  "cylinder-rectangle": {
    label: "Rectangle",
    hint: "Turn the plane so it runs parallel to the cylinder’s axis.",
    why: "Two straight lines on the curved side and two lines across the end faces bound a rectangle.",
  },
  "cylinder-ellipse": {
    label: "Ellipse",
    hint: "Tilt the plane away from a circular cut, but keep the whole ellipse between the flat ends.",
    why: "An oblique plane stretches the circular slice into an ellipse. This cut stays clear of both end faces.",
  },
  "cylinder-half-ellipse": {
    label: "Half an ellipse",
    hint: "Tilt the plane, then put the centre of the full ellipse at the centre of one flat end.",
    why: "One end face clips the full ellipse through its centre, leaving one elliptical arc and its straight diameter.",
  },
  "cylinder-thin-rectangle": {
    label: "Very thin rectangle",
    hint: "Keep the plane parallel to the cylinder’s axis, then slide it very close to the curved side.",
    why: "The height stays fixed but the chord across each end gets very short. At the tangent position, the rectangle collapses to a line.",
    note: "A near-tangent cut makes one very delicate printed piece.",
  },
  "cone-circle": {
    label: "Circle",
    hint: "Keep the plane perpendicular to the cone’s central axis.",
    why: "All points around this slice lie the same distance from its centre, producing a circle.",
  },
  "cone-ellipse": {
    label: "Ellipse",
    hint: "Tilt the plane gently, without reaching the cone’s tip or flat base.",
    why: "The plane crosses the curved side in a complete closed ellipse. A circle is its most symmetric special case.",
  },
  "cone-parabola": {
    label: "Parabola",
    hint: "Tilt the plane until it is parallel to one straight sloping line on the cone’s side.",
    why: "A plane parallel to a straight line on the cone’s side produces a parabolic arc. The finite cone’s base closes it with a straight edge.",
  },
  "cone-hyperbola": {
    label: "Hyperbola",
    hint: "Stand the plane parallel to the cone’s axis, then move it off the axis so it misses the tip.",
    why: "This upright plane cuts one branch of a hyperbola. An infinite double cone would give both branches.",
  },
  "cone-lines": {
    label: "Triangle",
    hint: "Stand the plane upright and move it through the cone’s tip and central axis.",
    why: "A plane through the tip meets the cone’s sides in two straight lines. The flat base joins them to form a triangle.",
  },
};

const POLYGON_NAMES: Record<number, string> = {
  3: "Triangle",
  4: "Quadrilateral",
  5: "Pentagon",
  6: "Hexagon",
  7: "Heptagon",
  8: "Octagon",
  9: "Nonagon",
  10: "Decagon",
};

export function shapeName(kind: ShapeKind, sides: number | null): string {
  const polygon = sides ? (POLYGON_NAMES[sides] ?? `${sides}-sided polygon`) : "";
  switch (kind) {
    case "empty":
      return "No slice yet";
    case "equilateral-triangle":
      return "Equilateral triangle";
    case "symmetric-pentagon":
      return "Symmetric pentagon";
    case "regular-polygon":
      return `Regular ${polygon.toLowerCase()}`;
    case "half-ellipse":
      return "Half an ellipse";
    case "clipped-ellipse":
      return "Clipped ellipse";
    case "thin-rectangle":
      return "Very thin rectangle";
    case "parabola":
      return "Parabola + base edge";
    case "hyperbola":
      return "Hyperbola · one branch";
    case "pair-of-lines":
      return "Triangle";
    case "near-tip":
      return "Cut near the tip";
    case "polygon":
      return polygon;
    default:
      return kind[0].toUpperCase() + kind.slice(1);
  }
}

export const SHAPE_DETAIL: Partial<Record<ShapeKind, string>> = {
  empty: "Move the plane through the inside of the solid.",
  circle: "The plane is perpendicular to the axis.",
  ellipse: "A tilted plane cuts a complete ellipse from the curved side.",
  "half-ellipse": "One flat end cuts the ellipse through its centre, leaving an arc and a straight diameter.",
  "clipped-ellipse": "A flat end cuts off part of the ellipse, adding a straight closing edge.",
  rectangle: "Each side of the slice comes from a face or a straight line on the surface.",
  "thin-rectangle": "Close to the curved side, the chord across each end gets very short.",
  parabola: "The plane is parallel to a sloping line on the cone. The base closes the parabolic arc.",
  hyperbola: "One branch meets this single cone. Its flat base closes the arc.",
  "pair-of-lines": "Two straight lines meet at the tip. The flat base closes them into a triangle.",
  "near-tip": "Move the plane slightly away from the tip to separate the nearby conic sections.",
  "symmetric-pentagon": "Its two halves match in a mirror, even though its five sides are not all equal.",
};

export const POLYGON_DETAIL = "Each side of the slice comes from a face crossed by the cutting plane.";

export const LABEL = {
  solid: "Solid",
  find: "Shapes to find",
  found: "found",
  predictFirst: "Predict first:",
  question: "slide this triangle from the corner to the centre. Will it keep three sides all the way?",
  prediction: "Your prediction",
  yes: "Yes, three sides",
  no: "No, it changes",
  slideOn: "Slide past the middle to find out…",
  guidedYes: "Right: it grows from three sides to six. ",
  guidedNo: "Not quite: it grows from three sides to six. ",
  guidedWhy:
    "Near the corner the plane crosses three faces; by the middle it crosses all six, and each face gives one side.",
  tilt: "Tilt",
  turn: "Turn",
  slide: "Slide",
  apart: "Pull the pieces apart",
  sweep: "Sweep through",
  stop: "Stop",
  showMe: "Show me",
  hint: "Hint",
  sides: "Sides",
  curved: "curved",
  area: "Area",
  perimeter: "Perimeter",
  units: "Units: the cube’s edge is 1. The cylinder and cone are 1 unit tall.",
  stlSize: "Longest side (mm)",
  download: "Download both pieces (STL)",
  stlNote: "Generated in your browser. Check size, supports and thin parts in your slicer before printing.",
  canvas: (solid: string, shape: string) =>
    `A ${solid.toLowerCase()} cut by a red laser plane. The slice is a ${shape.toLowerCase()}. Drag or use the arrow keys to turn the view.`,
  slice: (shape: string) => `The slice seen straight on: ${shape.toLowerCase()}`,
};
