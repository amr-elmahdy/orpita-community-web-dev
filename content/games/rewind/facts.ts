import type { GameFacts } from "../../types";
import type { JamBadge } from "@/lib/jams";

/** Verified numbers for this game: platforms, plays, rating, jam ranks. */
/** The jam this game was made for, with its logo. Read by the QuickStats row: the logo's alt and title. */
export const jamBadge: JamBadge = { name: "Orpita Mini Game Jam 2026", logo: "/images/jams/orpita.webp", width: 135, height: 132 };

export const facts: GameFacts = {
    slug: "rewind",
    image: "/images/games/rewind/rewind-cover.webp",
    story: "news/orpita-mini-game-jam-2026/",
    platforms: ["Browser"],
    results: [],
    gameId: 4784427,
    playCount: 61,
    rating: { value: 5, count: 1 },
};
