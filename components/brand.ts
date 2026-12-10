/** Brand helpers that are safe to use in client components. */

export type BrandColor = "burgundy" | "gold" | "green" | "blue";

/** Tailwind classes for each brand colour, so exhibits never hand-pick hex values. */
export const accentClasses: Record<
  BrandColor,
  { text: string; tint: string }
> = {
  burgundy: {
    text: "text-burgundy",
    tint: "bg-burgundy-50",
  },
  gold: {
    text: "text-gold-700",
    tint: "bg-gold-50",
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
