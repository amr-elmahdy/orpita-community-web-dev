import { games } from "@/content";
import { getGameFacts, type Platform } from "@/data/games";
import type { Locale } from "@/i18n/config";
import { pageUrl } from "@/lib/site";

/** Minimum number of ratings before a rating is shown or used for sorting. One-vote scores say nothing. */
export const MIN_RATINGS = 10;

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
}

export const FEATURED = ["the-last-lantern", "catastrophe"];

const num = (n: number) => n.toLocaleString("en-US");

/** Everything the overview page shows, built from the same verified data as the game pages. */
export function overviewGames(locale: Locale): OverviewGame[] {
  return games.map((g) => {
    const f = getGameFacts(g.slug);
    if (!f) throw new Error(`No verified facts for "${g.slug}"`);
    const t = g.text.en;
    let placing: OverviewGame["placing"] = null;
    if (g.jam?.overall) placing = { text: `#${num(g.jam.overall.rank)} overall`, entries: g.jam.entries };
    else if (g.jam?.categories.length) {
      const best = [...g.jam.categories].sort((a, b) => a.rank - b.rank)[0];
      placing = { text: `#${num(best.rank)} in ${best.key}`, entries: g.jam.entries };
    }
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
    };
  });
}

export { num };
