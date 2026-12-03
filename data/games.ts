import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";

export type Platform = "Browser" | "Windows" | "Android" | "iOS";

/** Language-independent facts about a game. The words live in i18n/. */
export interface GameFacts {
  slug: string;
  image: string;
  story: string | null;
  platforms: Platform[];
  results: [category: string, rank: number, total: number][];
  gameId: number;
  playCount: number;
  rating: { value: number; count: number } | null;
}

export interface Game extends GameFacts {
  title: string;
  jam: string;
  brief: string;
  lead: string;
  url: string;
  published: string;
  kind: string;
  emptyJamNote: string;
  /** Names shown to the reader, already in the page language. */
  platformLabels: Record<Platform, string>;
  categoryLabels: Record<string, string>;
}

const facts: GameFacts[] = [
  {
    slug: "final-notice",
    image: "/images/games/final-notice/final-notice-cover.webp",
    story: null,
    platforms: ["Browser"],
    results: [
      ["Story", 168, 420],
      ["Cinematography", 180, 420],
      ["Music", 181, 420],
    ],
    gameId: 5081870,
    playCount: 12,
    rating: null,
  },
  {
    slug: "catastrophe",
    image: "/images/games/catastrophe.webp",
    story: "news/brackeys-game-jam-2026-2/",
    platforms: ["Browser", "Windows"],
    results: [
      ["Visuals", 46, 2237],
      ["Audio", 145, 2237],
      ["Innovation", 378, 2237],
    ],
    gameId: 4950365,
    playCount: 143,
    rating: { value: 3.5979622641509437, count: 53 },
  },
  {
    slug: "the-last-lantern",
    image: "/images/games/the-last-lantern.webp",
    story: "news/gmtk-game-jam-2026/",
    platforms: ["Browser"],
    results: [
      ["Narrative", 312, 10514],
      ["Audio", 656, 10514],
      ["Artwork", 832, 10514],
    ],
    gameId: 4821363,
    playCount: 257,
    rating: { value: 3.8019452631578945, count: 95 },
  },
  {
    slug: "rewind",
    image: "/images/games/rewind/rewind-cover.webp",
    story: "news/orpita-mini-game-jam-2026/",
    platforms: ["Browser"],
    results: [],
    gameId: 4784427,
    playCount: 61,
    rating: { value: 5, count: 1 },
  },
  {
    slug: "one-more-day",
    image: "/images/games/one-more-day/one-more-day-cover.webp",
    story: "news/gmtk-game-jam-2025/",
    platforms: ["Windows", "Android"],
    results: [["Narrative", 1694, 9513], ["Artwork", 2704, 9513], ["Audio", 3488, 9513]],
    gameId: 3775315,
    playCount: 91,
    rating: { value: 5, count: 1 },
  },
];

/** Verified facts for one game (platforms, plays, rating, jam ranks), or undefined when the game is unknown. */
export const getGameFacts = (slug: string): GameFacts | undefined => facts.find((f) => f.slug === slug);

const titles: Record<string, string> = {
  "final-notice": "Final Notice",
  catastrophe: "Catastrophe",
  "the-last-lantern": "The Last Lantern",
  rewind: "Rewind",
  "one-more-day": "One More Day",
};

/** Games in the page language. Game and jam names stay in English in both languages. */
export function getGames(locale: Locale, messages: Messages): Game[] {
  return facts.map((g) => {
    const text = messages.games.items[g.slug];
    return {
      ...g,
      ...text,
      title: titles[g.slug],
      url: pageUrl(locale, `games/${g.slug}/`),
      story: g.story ? pageUrl(locale, g.story) : null,
      platformLabels: messages.games.platforms,
      categoryLabels: messages.games.categories,
    };
  });
}

