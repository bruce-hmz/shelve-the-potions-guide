import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: ReadonlyArray<readonly [path: string, lastModified: string]> = [
    ["/", "2026-09-01"],
    ["/walkthrough/", "2026-09-01"],
    ["/walkthrough/first-room/", "2026-10-22"],
    ["/walkthrough/all-puzzle-solutions/", "2026-10-21"],
    ["/puzzles/clock-puzzle/", "2026-09-01"],
    ["/puzzles/color-puzzle/", "2026-09-07"],
    ["/puzzles/chess-pieces/", "2026-09-15"],
    ["/puzzles/greek-letters/", "2026-09-01"],
    ["/puzzles/moon-orientation/", "2026-09-02"],
    ["/puzzles/flower-ordering/", "2026-09-05"],
    ["/puzzles/solitaire-cards/", "2026-09-01"],
    ["/puzzles/compass/", "2026-09-01"],
    ["/puzzles/runes-books/", "2026-09-16"],
    ["/puzzles/weather-forecast/", "2026-09-01"],
    ["/puzzles/scales-numbers/", "2026-09-01"],
    ["/puzzles/number-of-corners/", "2026-10-06"],
    ["/help/abilities-and-hints/", "2026-09-11"],
    ["/help/achievements/", "2026-09-30"],
    ["/help/missing-potions/", "2026-10-09"],
    ["/help/no-abilities-run/", "2026-10-21"],
    ["/help/settings-and-comfort/", "2026-10-15"],
  ];

  return entries.map(([path, lastModified]) => ({
    url: new URL(path, site.url).toString(),
    lastModified,
  }));
}
