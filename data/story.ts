import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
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

/** Language-independent parts of each timeline milestone, in the same order as i18n story.milestones.
 *  `href` overrides the default page lookup; `noLink` keeps the card but drops its link and button. */
const milestoneFacts: {
  path: string;
  href?: string;
  noLink?: boolean;
  cta?: string;
  kind: "article" | "game";
  poster: boolean;
  image?: string;
  art?: boolean;
}[] = [
  { path: "news/one-year-in-orbit/", noLink: true, kind: "article", poster: true, image: "/images/story/original-orpita-introduction-poster.webp" },
  { path: "news/gmtk-game-jam-2025/", kind: "article", poster: false, image: "/images/games/one-more-day/one-more-day-cover.webp" },
  { path: "news/end-of-season-1/", href: "seasons/?season=1", cta: "See the season", kind: "article", poster: true, image: "/images/story/season-1-training-certificates-poster.webp" },
  { path: "news/season-2-new-members/", href: "join/", cta: "Join the team", kind: "article", poster: true, image: "/images/story/orpita-recruitment-announcement.webp" },
  { path: "news/one-year-in-orbit/", noLink: true, kind: "article", poster: false, image: "/images/story/one-year-in-orbit.webp" },
  { path: "news/orpita-x-paradox/", noLink: true, kind: "article", poster: false, image: "/images/story/orpita-x-paradox.webp" },
  { path: "news/orpita-mini-game-jam-2026/", kind: "article", poster: false, image: "/images/games/rewind/rewind-cover.webp" },
  { path: "games/the-last-lantern/", kind: "game", poster: false, image: "/images/games/the-last-lantern.webp" },
  { path: "news/fcai-gd-club-jam-3/", kind: "article", poster: false, image: "/images/story/a-community-partnership.webp" },
  { path: "news/brackeys-game-jam-2026-2/", kind: "article", poster: false, image: "/images/games/catastrophe.webp" },
  { path: "games/final-notice/", kind: "game", poster: false, image: "/images/games/final-notice/final-notice-cover.webp" },
  { path: "news/season-2-best-members/", href: "seasons/?season=2", cta: "See the season", kind: "article", poster: false, art: true },
];

const newsFacts: { path: string; href?: string; cta?: string; image?: string; art?: boolean }[] = [
  { path: "news/season-2-best-members/", href: "seasons/?season=2", cta: "See the season", art: true },
  { path: "news/brackeys-game-jam-2026-2/", image: "/images/games/catastrophe.webp" },
  { path: "news/fcai-gd-club-jam-3/", image: "/images/story/a-community-partnership.webp" },
];

/** A local page, or the English page when the entry asks for another route. */
const localHref = (locale: Locale, f: { path: string; href?: string }): string =>
  f.href ? `/${locale}/${f.href}` : pageUrl(locale, f.path);

export function getMilestones(locale: Locale, messages: Messages): Milestone[] {
  return milestoneFacts.map((f, i) => ({
    ...messages.story.milestones[i],
    href: f.noLink ? undefined : localHref(locale, f),
    cta: f.cta ?? (f.kind === "game" ? messages.story.exploreGame : messages.story.readArticle),
    poster: f.poster,
    image: f.image,
    art: f.art,
  }));
}

export function getNews(locale: Locale, messages: Messages): NewsItem[] {
  return newsFacts.map((f, i) => ({
    ...messages.story.news[i],
    href: localHref(locale, f),
    cta: f.cta ?? messages.story.readArticle,
    image: f.image,
    art: f.art,
  }));
}
