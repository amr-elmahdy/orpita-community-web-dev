import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import type { ArticleSlug } from "@/content/news";
import { pageUrl } from "@/lib/site";

export interface Milestone {
  date: string;
  title: string;
  /** Absent when the chapter has no page to open: the card stays, without a link or a button. */
  href?: string;
  text: string;
  cta: string;
  poster: boolean;
  image?: string;
  alt: string;
  art?: boolean;
}

export interface NewsItem {
  date: string;
  title: string;
  text: string;
  href?: string;
  cta?: string;
  image?: string;
  alt?: string;
  art?: boolean;
}

/**
 * What a story card opens: a real article in content/news, another page on this site, or no page
 * at all. An article is named by its slug and that slug is checked against the news manifest, so a
 * card can no longer point at a news page that does not exist. Nothing here can carry both.
 */
type StoryTarget =
  | { article: ArticleSlug; href?: never; noLink?: never }
  | { href: string; article?: never; noLink?: never }
  | { noLink: true; article?: never; href?: never };

/** The link a card opens, or undefined for a card with no page. */
const hrefOf = (locale: Locale, f: StoryTarget): string | undefined =>
  "article" in f ? pageUrl(locale, `news/${f.article}/`) : "href" in f ? `/${locale}/${f.href}` : undefined;

/** Language-independent parts of each timeline milestone, in the same order as i18n story.milestones. */
const milestoneFacts: (StoryTarget & {
  cta?: "seeSeason" | "joinTeam";
  kind: "article" | "game";
  poster: boolean;
  image?: string;
  art?: boolean;
})[] = [
  { noLink: true, kind: "article", poster: true, image: "/images/story/original-orpita-introduction-poster.webp" },
  { article: "gmtk-game-jam-2025", kind: "article", poster: false, image: "/images/games/one-more-day/one-more-day-cover.webp" },
  { href: "seasons/?season=1", cta: "seeSeason", kind: "article", poster: true, image: "/images/story/season-1-training-certificates-poster.webp" },
  { href: "join/", cta: "joinTeam", kind: "article", poster: true, image: "/images/story/orpita-recruitment-announcement.webp" },
  { noLink: true, kind: "article", poster: false, image: "/images/story/one-year-in-orbit.webp" },
  { noLink: true, kind: "article", poster: false, image: "/images/story/orpita-x-paradox.webp" },
  { article: "orpita-mini-game-jam-2026", kind: "article", poster: false, image: "/images/games/rewind/rewind-cover.webp" },
  { href: "games/the-last-lantern/", kind: "game", poster: false, image: "/images/games/the-last-lantern.webp" },
  { article: "fcai-gd-club-jam-3", kind: "article", poster: false, image: "/images/story/a-community-partnership.webp" },
  { article: "brackeys-game-jam-2026-2", kind: "article", poster: false, image: "/images/games/catastrophe.webp" },
  { href: "games/final-notice/", kind: "game", poster: false, image: "/images/games/final-notice/final-notice-cover.webp" },
  // Temporary art: the Season 2 card reuses the season 1 poster until a real Season 2 image exists.
  { href: "seasons/?season=2", cta: "seeSeason", kind: "article", poster: false, image: "/images/story/season-1-training-certificates-poster.webp" },
];

const newsFacts: (StoryTarget & { cta?: "seeSeason" | "joinTeam"; image?: string; art?: boolean })[] = [
  { href: "seasons/?season=2", cta: "seeSeason", art: true },
  { article: "brackeys-game-jam-2026-2", image: "/images/games/catastrophe.webp" },
  { article: "fcai-gd-club-jam-3", image: "/images/story/a-community-partnership.webp" },
];

export function getMilestones(locale: Locale, messages: Messages): Milestone[] {
  if (messages.story.milestones.length !== milestoneFacts.length)
    throw new Error(
      `Story milestones: ${milestoneFacts.length} facts but ${messages.story.milestones.length} copy entries`,
    );
  return milestoneFacts
    .map((f, i): Milestone | null => {
    const copy = messages.story.milestones[i];
    if (!copy) return null;
    const href = hrefOf(locale, f);
    return {
      ...copy,
      ...(href === undefined ? {} : { href }),
      cta: f.cta ? messages.story[f.cta] : f.kind === "game" ? messages.story.exploreGame : messages.story.readArticle,
      poster: f.poster,
      ...(f.image === undefined ? {} : { image: f.image }),
      ...(f.art === undefined ? {} : { art: f.art }),
    };
    })
    .filter((m): m is Milestone => m !== null);
}

export function getNews(locale: Locale, messages: Messages): NewsItem[] {
  if (messages.story.news.length !== newsFacts.length)
    throw new Error(`Story news: ${newsFacts.length} facts but ${messages.story.news.length} copy entries`);
  return newsFacts
    .map((f, i): NewsItem | null => {
    const copy = messages.story.news[i];
    if (!copy) return null;
    const href = hrefOf(locale, f);
    return {
      ...copy,
      ...(href === undefined ? {} : { href }),
      cta: f.cta ? messages.story[f.cta] : messages.story.readArticle,
      ...(f.image === undefined ? {} : { image: f.image }),
      ...(f.art === undefined ? {} : { art: f.art }),
    };
    })
    .filter((n): n is NewsItem => n !== null);
}
