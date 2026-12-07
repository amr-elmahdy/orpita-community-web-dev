import type { GameEntry, GameFacts, Platform } from "../types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";
import { bestRecord } from "@/lib/game-stats";
import { formatNumber } from "@/lib/format";
import { entry as theLastLantern } from "./the-last-lantern/entry";
import { entry as oneMoreDay } from "./one-more-day/entry";
import { entry as catastrophe } from "./catastrophe/entry";
import { entry as rewind } from "./rewind/entry";
import { entry as finalNotice } from "./final-notice/entry";
import { facts as finalNoticeFacts } from "./final-notice/facts";
import { facts as catastropheFacts } from "./catastrophe/facts";
import { facts as theLastLanternFacts } from "./the-last-lantern/facts";
import { facts as rewindFacts } from "./rewind/facts";
import { facts as oneMoreDayFacts } from "./one-more-day/facts";
import { jamBadge as finalNoticeBadge } from "./final-notice/facts";
import { jamBadge as catastropheBadge } from "./catastrophe/facts";
import { jamBadge as theLastLanternBadge } from "./the-last-lantern/facts";
import { jamBadge as rewindBadge } from "./rewind/facts";
import { jamBadge as oneMoreDayBadge } from "./one-more-day/facts";
import type { JamBadge } from "@/lib/jams";
import featuredJson from "./featured.json";

/**
 * Every game page, in the order the site lists them. Each game owns one folder:
 * text.json holds its words, facts.ts its numbers, entry.ts joins them.
 */
export const games: GameEntry[] = [theLastLantern, oneMoreDay, catastrophe, rewind, finalNotice];

/** The same games as verified numbers, in the order the games list page draws them. */
export const gameFacts: GameFacts[] = [finalNoticeFacts, catastropheFacts, theLastLanternFacts, rewindFacts, oneMoreDayFacts];

/** Verified facts for one game (platforms, plays, rating, jam ranks), or undefined when the game is unknown. */
export const getGameFacts = (slug: string): GameFacts | undefined => gameFacts.find((f) => f.slug === slug);

/** The jam each game was made for, with its logo, read by the QuickStats row as the logo's alt and title.
 * The badge lives in each game's own facts.ts; this only pairs it with that game's slug, the same way
 * getGameFacts pairs the facts, so there is no second list of jams to keep in step. */
const JAM_BADGES: Record<string, JamBadge> = Object.fromEntries(
  [
    [finalNoticeFacts.slug, finalNoticeBadge],
    [catastropheFacts.slug, catastropheBadge],
    [theLastLanternFacts.slug, theLastLanternBadge],
    [rewindFacts.slug, rewindBadge],
    [oneMoreDayFacts.slug, oneMoreDayBadge],
  ] as [string, JamBadge][],
);

export const jamBadgeOf = (slug: string): JamBadge | null => JAM_BADGES[slug] ?? null;

/** One game on the home page: the verified numbers plus the short card text. */
export interface Game extends GameFacts {
  title: string;
  jam: string;
  brief: string;
  lead: string;
  url: string;
  published: string;
  emptyJamNote: string;
  /** Names shown to the reader, already in the page language. */
  platformLabels: Record<Platform, string>;
  categoryLabels: Record<string, string>;
}

/** Games in the page language, for the home page slideshow and dossier. */
export function getGames(locale: Locale, messages: Messages): Game[] {
  return gameFacts.map((f) => {
    const entry = games.find((g) => g.slug === f.slug);
    if (!entry) throw new Error(`No game entry for facts "${f.slug}"`);
    return {
      ...f,
      ...entry.text[locale].card,
      title: entry.title,
      url: pageUrl(locale, `games/${f.slug}/`),
      story: f.story ? pageUrl(locale, f.story) : null,
      platformLabels: messages.games.platforms,
      categoryLabels: messages.games.categories,
    };
  });
}

/** Minimum number of ratings before a rating is shown or used for sorting. One-vote scores say nothing. */
const MIN_RATINGS = 10;

export interface OverviewGame {
  slug: string;
  title: string;
  banner: { src: string; width: number; height: number };
  icon: string;
  tagline: string;
  summary: string;
  badges: string[];
  platforms: Platform[];
  jam: string;
  plays: number;
  rating: { value: number; count: number } | null;
  /** Release date as a timestamp, from the game's own "published" info. */
  time: number;
  published: string;
  gameHref: string;
  storyHref: string | null;
  playUrl: string;
  /** Overall jam placing when the jam published one, else the best category placing. */
  placing: { text: string; entries: number } | null;
  /** Best jam result for the record badge: the overall rank first, else the best category. Only when it is in the top 20%, like the game page. */
  record: { top: number; rank: number; label: string } | null;
  /** "jam" when the game was made for a game jam, "original" otherwise. */
  kind: "jam" | "original";
}

/** The games that lead the games page, listed next to the games themselves. */
export const FEATURED: string[] = featuredJson;

/** Everything the overview page shows, built from the same verified data as the game pages. */
export function overviewGames(locale: Locale, messages: Messages): OverviewGame[] {
  return games.map((g) => {
    const f = getGameFacts(g.slug);
    if (!f) throw new Error(`No verified facts for "${g.slug}"`);
    const t = g.text.en;
    let placing: OverviewGame["placing"] = null;
    if (g.jam?.overall) placing = { text: `#${formatNumber(g.jam.overall.rank)} overall`, entries: g.jam.entries };
    else {
      const jam = g.jam;
      const best = [...(jam?.categories ?? [])].sort((a, b) => a.rank - b.rank)[0];
      if (best && jam) placing = { text: `#${formatNumber(best.rank)} in ${best.key}`, entries: jam.entries };
    }
    const entry = g.jam ? bestRecord(g.jam.overall, g.jam.categories, g.jam.entries) : null;
    const record = entry && {
      top: entry.top,
      rank: entry.rank,
      label: entry.key === null ? messages.games.overall : messages.games.categories[entry.key as keyof Messages["games"]["categories"]] ?? entry.key,
    };
    return {
      slug: g.slug,
      title: g.title,
      banner: { src: g.banner.src, width: g.banner.width, height: g.banner.height },
      icon: g.icon,
      tagline: t.tagline,
      summary: t.summary,
      badges: t.badges,
      platforms: f.platforms,
      jam: t.jam,
      plays: f.playCount,
      rating: f.rating && f.rating.count >= MIN_RATINGS ? f.rating : null,
      time: Date.parse(t.info.published),
      published: t.info.published,
      gameHref: pageUrl(locale, `games/${g.slug}/`),
      storyHref: g.articleSlug ? pageUrl(locale, `news/${g.articleSlug}/`) : null,
      playUrl: g.playUrl,
      placing,
      record,
      kind: t.jam ? "jam" : "original",
    };
  });
}
