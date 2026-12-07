import type { GameFacts, JamResult } from "../../types";
import type { JamBadge } from "@/lib/jams";
import { topResults } from "../helpers";

/** Verified numbers for this game: platforms, plays, rating, jam ranks. The jam block is the one
 * copy of the jam numbers; entry.ts reads it and results is derived from it. */
const jamResult: JamResult = {
  name: "GMTK Game Jam 2026",
  url: "https://itch.io/jam/gmtk-jam-2026/rate/4821363",
  entries: 10514,
  overall: { rank: 569 }, // 569 of 10,514 = 5.4%, shown as Top 5% (Amr, from the jam ratings spreadsheet)
  categories: [
    { key: "Narrative", rank: 312, score: 3.957 },
    { key: "Audio", rank: 656, score: 3.702 },
    { key: "Artwork", rank: 832, score: 4.117 },
    { key: "Enjoyment", rank: 2257, score: 3.436 },
    { key: "Creativity", rank: 2304, score: 3.734 },
  ],
};

/** The jam this game was made for, with its logo. Read by the QuickStats row: the logo's alt and title. */
export const jamBadge: JamBadge = { name: "GMTK Game Jam 2026", logo: "/images/jams/gmtk-2026.webp", width: 166, height: 132 };

export const facts: GameFacts = {
    slug: "the-last-lantern",
    image: "/images/games/the-last-lantern.webp",
    story: "news/gmtk-game-jam-2026/",
    platforms: ["Browser"],
    jamResult,
    results: topResults(jamResult),
    gameId: 4821363,
    playCount: 257,
    rating: { value: 3.8019452631578945, count: 95 },
};
