import type { GameFacts, JamResult } from "../../types";
import { topResults } from "../helpers";

/** Verified numbers for this game: platforms, plays, rating, jam ranks. The jam block is the one
 * copy of the jam numbers; entry.ts reads it and results is derived from it. */
const jamResult: JamResult = {
  name: "GMTK Game Jam 2025",
  url: "/404/",
  entries: 9513,
  categories: [
    { key: "Narrative", rank: 1694, score: 2.933 },
    { key: "Artwork", rank: 2704, score: 3.367 },
    { key: "Audio", rank: 3488, score: 2.867 },
    { key: "Creativity", rank: 6307, score: 2.633 },
    { key: "Enjoyment", rank: 6784, score: 2.2 },
  ],
};

export const facts: GameFacts = {
    slug: "one-more-day",
    image: "/images/games/one-more-day/one-more-day-cover.webp",
    story: "news/gmtk-game-jam-2025/",
    platforms: ["Windows", "Android"],
    jamResult,
    results: topResults(jamResult),
    gameId: 3775315,
    playCount: 91,
    rating: { value: 5, count: 1 },
};
