/** Brand helpers that are safe to use in client components. */

export type BrandColor = "red" | "yellow" | "green" | "blue";

/** Tailwind classes for each brand colour, so exhibits never hand-pick hex values. */
export const accentClasses: Record<BrandColor, { text: string; tint: string }> = {
  red: {
    text: "text-red",
    tint: "bg-red-50",
  },
  yellow: {
    text: "text-yellow-700",
    tint: "bg-yellow-50",
  },
  green: {
    text: "text-green",
    tint: "bg-green-50",
  },
  blue: {
    text: "text-blue",
    tint: "bg-blue-50",
  },
};
