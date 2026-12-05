import { games } from "@/content";
import featuredJson from "@/content/games/featured.json";
import { getGameFacts, type Platform } from "@/data/games";
import type { Locale } from "@/i18n/config";
import { pageUrl } from "@/lib/site";
import { RECORD_LIMIT, topPercent } from "@/lib/game-stats";
import { formatNumber } from "@/lib/format";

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
export function overviewGames(locale: Locale): OverviewGame[] {
  return games.map((g) => {
    const f = getGameFacts(g.slug);
    if (!f) throw new Error(`No verified facts for "${g.slug}"`);
    const t = g.text.en;
    let placing: OverviewGame["placing"] = null;
    if (g.jam?.overall) placing = { text: `#${formatNumber(g.jam.overall.rank)} overall`, entries: g.jam.entries };
    else if (g.jam?.categories.length) {
      const best = [...g.jam.categories].sort((a, b) => a.rank - b.rank)[0];
      placing = { text: `#${formatNumber(best.rank)} in ${best.key}`, entries: g.jam.entries };
    }
    let record: OverviewGame["record"] = null;
    if (g.jam?.overall && topPercent(g.jam.overall.rank, g.jam.entries) <= RECORD_LIMIT) {
      record = { top: topPercent(g.jam.overall.rank, g.jam.entries), rank: g.jam.overall.rank, label: "Overall" };
    } else if (g.jam?.categories.length) {
      const best = [...g.jam.categories].sort((a, b) => a.rank - b.rank)[0];
      if (topPercent(best.rank, g.jam.entries) <= RECORD_LIMIT) record = { top: topPercent(best.rank, g.jam.entries), rank: best.rank, label: best.key };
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
      record,
      kind: t.jam ? "jam" : "original",
    };
  });
}
