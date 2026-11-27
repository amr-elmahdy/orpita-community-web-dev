import { articles } from "@/content";
import type { ArticleKind, Img } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { pageUrl } from "@/lib/site";

/** The articles shown in the featured slider, in order. */
export const FEATURED_NEWS = ["brackeys-game-jam-2026-2", "fcai-gd-club-jam-3", "gmtk-game-jam-2026"];

export const KIND_LABELS: Record<ArticleKind, string> = { devlog: "Devlog", event: "Event", "game-update": "Game update" };

/** Season label for an article. Articles outside any season are "No season". */
export const seasonLabel = (season: number | undefined) => (season ? `Season ${season}` : "No season");

export interface NewsRow {
  slug: string;
  title: string;
  description: string;
  /** Month and year, from the article's own subtitle, e.g. "October 2026". */
  dateLabel: string;
  /** Publish date as a timestamp, for sorting. */
  time: number;
  image: Img;
  kind: ArticleKind;
  season: number | undefined;
  href: string;
}

/** Month and year as a short label: "October 2026" becomes "Oct 2026". */
export const shortDate = (time: number) => new Date(time).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** One row per article, built from the article data. English text on both language routes until the Arabic text exists. */
export function newsRows(locale: Locale): NewsRow[] {
  return articles.map((a) => {
    const t = a.text.en;
    return {
      slug: a.slug,
      title: t.title,
      description: t.description,
      dateLabel: t.subtitle,
      time: Date.parse(a.published.length === 7 ? `${a.published}-01` : a.published),
      image: a.hero,
      kind: a.kind,
      season: a.season,
      href: pageUrl(locale, `news/${a.slug}/`),
    };
  });
}
