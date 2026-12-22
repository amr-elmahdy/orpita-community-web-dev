import type { Locale } from "@/i18n/config";
import type { ArticleEntry, ArticleText, ArticleType } from "../types";
import brackeysJson from "./brackeys-game-jam-2026-2.json";
import fcaiJson from "./fcai-gd-club-jam-3.json";
import gmtk2025Json from "./gmtk-game-jam-2025.json";
import gmtk2026Json from "./gmtk-game-jam-2026.json";
import miniJson from "./orpita-mini-game-jam-2026.json";

/** Per-language text map. One language today, so this is a single-entry record. */
type LocalizedText<T> = Record<Locale, T>;

/**
 * One article's data file. Everything an article page needs that is not prose lives
 * here, so a new article is a JSON file plus one line in FILES below: nothing in the
 * code names a date, an image, an alt or a season by hand.
 */
export interface ArticleFile {
  hero: string;
  /** Width and height of the hero image, so the page can reserve its space. */
  heroSize: [number, number];
  /** Alt text for the hero image. Empty means decorative. */
  heroAlt: string;
  /** Publish date, `YYYY-MM-DD` or `YYYY-MM`. The crawler and the structured data read this. */
  published: string;
  /** The date the piece is about: the event date. Every visible date on the site reads this one. */
  eventDate: string;
  /** Optional object-position for the hero image, e.g. "72% 40%", so the title side stays clear. */
  heroFocus?: string;
  type: ArticleType;
  season?: 1 | 2 | 3;
  /** Rank in the news featured slider, 1 first. 0 means not featured. */
  featured: number;
  /** The card the article shows in a list: its image and that image's alt. */
  card: { image: string; alt: string };
  text: LocalizedText<ArticleText>;
}

/** The article files, keyed by slug. The slug is the URL: /en/news/<slug>/. */
const FILES: Record<string, ArticleFile> = {
  "fcai-gd-club-jam-3": fcaiJson as ArticleFile,
  "gmtk-game-jam-2026": gmtk2026Json as ArticleFile,
  "brackeys-game-jam-2026-2": brackeysJson as ArticleFile,
  "orpita-mini-game-jam-2026": miniJson as ArticleFile,
  "gmtk-game-jam-2025": gmtk2025Json as ArticleFile,
};

/** The order the news index lists the articles in. */
const ORDER = [
  "fcai-gd-club-jam-3",
  "gmtk-game-jam-2026",
  "brackeys-game-jam-2026-2",
  "orpita-mini-game-jam-2026",
  "gmtk-game-jam-2025",
] as const;

/** Every article slug. Anything that links to an article types its link with this, so a slug that
 *  names no article fails to compile instead of pointing at a page that does not exist. */
export type ArticleSlug = (typeof ORDER)[number];

/** Publish date as a timestamp. A month-only date counts from its first day. */
export const publishedTime = (published: string): number =>
  Date.parse(published.length === 7 ? `${published}-01T00:00:00Z` : `${published}T00:00:00Z`);

/** Month and year as a short label: a publish date of 2026-10-02 reads "Oct 2026". */
export const shortMonthYear = (published: string): string =>
  new Date(publishedTime(published)).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

/** Month and year in full: a publish date of 2026-10-02 reads "October 2026". */
export const longMonthYear = (published: string, locale: Locale = "en"): string =>
  new Date(publishedTime(published)).toLocaleDateString(locale === "ar" ? "ar-EG" : "en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** The file for a slug, or a build failure: ORDER and FILES must name the same articles. */
const fileFor = (slug: string): ArticleFile => {
  const f = FILES[slug];
  if (!f) throw new Error(`No article file for "${slug}"`);
  return f;
};

const entry = (slug: string, f: ArticleFile): ArticleEntry => ({
  slug,
  type: f.type,
  season: f.season,
  hero: { src: f.hero, width: f.heroSize[0], height: f.heroSize[1], alt: f.heroAlt },
  published: f.published,
  eventDate: f.eventDate,
  heroFocus: f.heroFocus,
  text: f.text,
});

/** Every article, in the order the news index lists them. */
export const articles: ArticleEntry[] = ORDER.map((slug) => entry(slug, fileFor(slug)));

/** The date, image and alt each article shows when it appears as a card in a list. */
export interface ArticleCardMeta {
  date: string;
  image: string;
  alt: string;
}

/** One article's card. A missing card image or alt fails the build instead of sharing a picture. */
const cardMeta = (slug: string): ArticleCardMeta => {
  const f = fileFor(slug);
  if (!f.card || !f.card.image || !f.card.alt)
    throw new Error(`Article "${slug}" needs a card image and an alt in its JSON`);
  return { date: shortMonthYear(f.eventDate), image: f.card.image, alt: f.card.alt };
};

export const articleCardMeta: Record<string, ArticleCardMeta> = Object.fromEntries(
  ORDER.map((slug) => [slug, cardMeta(slug)]),
);

/** The articles in the featured slider, in their featured order. */
export const featuredArticles: ArticleEntry[] = ORDER.filter((slug) => fileFor(slug).featured > 0)
  .sort((a, b) => fileFor(a).featured - fileFor(b).featured)
  .map((slug) => entry(slug, fileFor(slug)));

export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
