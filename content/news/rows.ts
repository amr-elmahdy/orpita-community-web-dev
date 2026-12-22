import { articles, featuredArticles, longMonthYear, publishedTime } from "@/content";
import type { ArticleType, Img } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { pageUrl } from "@/lib/site";

/** The articles shown in the featured slider, in the order their data ranks them. */
export const FEATURED_NEWS: string[] = featuredArticles.map((article) => article.slug);

export const TYPE_LABELS: Record<ArticleType, string> = { devlog: "Devlog", event: "Event", games: "Games", "orpita-updates": "Orpita updates" };
export const typeLabel = (type: ArticleType, locale: Locale): string =>
  locale === "ar" ? { devlog: "يوميات تطوير", event: "فعالية", games: "ألعاب", "orpita-updates": "تحديثات Orpita" }[type] : TYPE_LABELS[type];

/** Season label for an article. Articles outside any season are "No season". */
export const seasonLabel = (season: number | undefined, locale: Locale = "en") =>
  locale === "ar" ? (season ? `سيزون ${season}` : "من غير سيزون") : season ? `Season ${season}` : "No season";

export interface NewsRow {
  slug: string;
  title: string;
  description: string;
  /** Month and year, from the article's event date, e.g. "October 2026". */
  dateLabel: string;
  /** Publish date as a timestamp, for sorting. */
  time: number;
  image: Img;
  type: ArticleType;
  season: number | undefined;
  href: string;
}

/** Month and year as a short label: "October 2026" becomes "Oct 2026". */
export const shortDate = (time: number) => new Date(time).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** One row per article, built from the article data. */
export function newsRows(locale: Locale): NewsRow[] {
  return articles.map((a) => {
    const t = a.text[locale];
    return {
      slug: a.slug,
      title: t.title,
      description: t.description,
      dateLabel: longMonthYear(a.eventDate, locale),
      time: publishedTime(a.published),
      image: a.hero,
      type: a.type,
      season: a.season,
      href: pageUrl(locale, `news/${a.slug}/`),
    };
  });
}
