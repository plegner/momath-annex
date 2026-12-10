import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import type { ExhibitInfo } from "./exhibit";

export { accentClasses } from "./brand";

/**
 * The exhibit registry.
 *
 * Exhibits register themselves: every folder in `app/exhibit/<slug>/` that
 * contains an `exhibit.json` file appears on the landing page. Adding an
 * exhibit never requires editing this file.
 */

/** A registered exhibit: its exhibit.json plus the folder name. */
export type ExhibitMeta = ExhibitInfo & {
  /** Folder name and URL segment: /exhibit/<slug>. */
  slug: string;
};

const EXHIBIT_DIR = path.join(process.cwd(), "app", "exhibit");

export async function getExhibits({
  includeUnlisted = false,
}: { includeUnlisted?: boolean } = {}): Promise<ExhibitMeta[]> {
  "use cache";
  const entries = await readdir(EXHIBIT_DIR, { withFileTypes: true });
  const metas: ExhibitMeta[] = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    try {
      const raw = await readFile(
        path.join(EXHIBIT_DIR, entry.name, "exhibit.json"),
        "utf8",
      );
      const meta = JSON.parse(raw) as ExhibitInfo;
      metas.push({ ...meta, slug: entry.name });
    } catch {
      // Folders without an exhibit.json are not exhibits.
    }
  }
  return metas
    .filter((m) => includeUnlisted || m.listed !== false)
    .sort(
      (a, b) =>
        (a.order ?? 100) - (b.order ?? 100) || a.title.localeCompare(b.title),
    );
}
