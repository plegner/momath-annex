import type { Metadata } from "next";
import type { BrandColor } from "./brand";

/**
 * The contents of an exhibit's `exhibit.json`. One file drives the exhibit's
 * hero, its landing-page tile and its page metadata. Client-safe: no fs.
 */
export type ExhibitInfo = {
  /** Exhibit name: the page title. Rendered in italics wherever it appears. */
  title: string;
  /** The inviting question or hook, shown under the title and on the tile. */
  tagline: string;
  /** One to three sentences that set up the surprise. Used in the hero, on the tile and as the meta description. Mentions of the title are italicised automatically. */
  description: string;
  /** Accent colour: "burgundy" | "gold" | "green" | "blue". */
  accent: BrandColor;
  /** Path under /public: the hero image and landing tile. */
  image: string;
  imageAlt: string;
  /** Optional two-line sticky note on the hero image: [plain, bold]. */
  note?: [string, string];
  status: "live" | "draft" | "proposal";
  /** Set to false to hide the exhibit from the landing page (e.g. the template). */
  listed?: boolean;
  /** Lower numbers appear first on the landing page. Defaults to 100. */
  order?: number;
};

/** Page metadata from exhibit.json: `export const metadata = exhibitMetadata(info);` */
export function exhibitMetadata(info: ExhibitInfo): Metadata {
  return { title: info.title, description: info.description };
}
