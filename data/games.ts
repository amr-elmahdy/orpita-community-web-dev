import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { gameFacts as facts } from "@/content/games";
import type { GameFacts, Platform } from "@/content/types";
import { pageUrl } from "@/lib/site";

export type { GameFacts, Platform };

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

