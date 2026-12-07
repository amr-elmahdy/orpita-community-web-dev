import type { GameFacts, JamResult } from "../../types";
import type { JamBadge } from "@/lib/jams";
import { topResults } from "../helpers";

/** Verified numbers for this game: platforms, plays, rating, jam ranks. The jam block is the one
 * copy of the jam numbers; entry.ts reads it and results is derived from it. */
const jamResult: JamResult = {
  name: "Spooktober 8th Annual Visual Novel Jam",
  url: "https://itch.io/jam/spooktober-2026",
  entries: 420,
  categories: [
    { key: "Story", rank: 168, score: 3.674 },
    { key: "Cinematography", rank: 180, score: 3.266 },
    { key: "Music", rank: 181, score: 3.266 },
    { key: "Overall Experience", rank: 239, score: 3.266 },
    { key: "Visuals", rank: 247, score: 3.266 },
    { key: "Voice Acting", rank: 267, score: 1.633 },
  ],
};

/** The jam this game was made for, with its logo. Read by the QuickStats row: the logo's alt and title. */
export const jamBadge: JamBadge = { name: "Spooktober 8th Annual Visual Novel Jam", logo: "/images/jams/spooktober-2026.webp", width: 235, height: 132 };

export const facts: GameFacts = {
    slug: "final-notice",
    image: "/images/games/final-notice/final-notice-cover.webp",
    story: null,
    platforms: ["Browser"],
    jamResult,
    results: topResults(jamResult),
    gameId: 5081870,
    playCount: 12,
    rating: null,
};
