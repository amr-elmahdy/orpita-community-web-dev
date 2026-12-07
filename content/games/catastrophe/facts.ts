import type { GameFacts, JamResult } from "../../types";
import type { JamBadge } from "@/lib/jams";
import { topResults } from "../helpers";

/** Verified numbers for this game: platforms, plays, rating, jam ranks. The jam block is the one
 * copy of the jam numbers; entry.ts reads it and results is derived from it. */
const jamResult: JamResult = {
  name: "Brackeys Game Jam 2026.2",
  url: "https://itch.io/jam/brackeys-16/rate/4950365",
  entries: 2237,
  overall: { rank: 254 },
  categories: [
    { key: "Visuals", rank: 46, score: 4.481 },
    { key: "Audio", rank: 145, score: 3.654 },
    { key: "Innovation", rank: 378, score: 3.308 },
    { key: "Gameplay", rank: 437, score: 3.25 },
    { key: "Enjoyment", rank: 497, score: 3.346 },
    { key: "Theme", rank: 649, score: 3.385 },
  ],
};

/** The jam this game was made for, with its logo. Read by the QuickStats row: the logo's alt and title. */
export const jamBadge: JamBadge = { name: "Brackeys Game Jam 2026.2", logo: "/images/jams/brackeys-2026-2.webp", width: 168, height: 132 };

export const facts: GameFacts = {
    slug: "catastrophe",
    image: "/images/games/catastrophe.webp",
    story: "news/brackeys-game-jam-2026-2/",
    platforms: ["Browser", "Windows"],
    jamResult,
    results: topResults(jamResult),
    gameId: 4950365,
    playCount: 143,
    rating: { value: 3.5979622641509437, count: 53 },
};
