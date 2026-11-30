import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";

export interface Milestone {
  date: string;
  title: string;
  href: string;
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
  href: string;
  image?: string;
  alt?: string;
  art?: boolean;
}

/** Language-independent parts of each timeline milestone, in the same order as i18n story.milestones. */
const milestoneFacts: { path: string; kind: "article" | "game"; poster: boolean; image?: string; art?: boolean }[] = [
  { path: "news/one-year-in-orbit/", kind: "article", poster: true, image: "/images/story/original-orpita-introduction-poster.webp" },
  { path: "news/gmtk-game-jam-2025/", kind: "article", poster: false, image: "/images/games/one-more-day/one-more-day-cover.webp" },
  { path: "news/end-of-season-1/", kind: "article", poster: true, image: "/images/story/season-1-training-certificates-poster.webp" },
  { path: "news/season-2-new-members/", kind: "article", poster: true, image: "/images/story/orpita-recruitment-announcement.webp" },
  { path: "news/one-year-in-orbit/", kind: "article", poster: false, image: "/images/story/one-year-in-orbit.webp" },
  { path: "news/orpita-x-paradox/", kind: "article", poster: false, image: "/images/story/orpita-x-paradox.webp" },
  { path: "news/orpita-mini-game-jam-2026/", kind: "article", poster: false, image: "/images/games/rewind/rewind-cover.webp" },
  { path: "games/the-last-lantern/", kind: "game", poster: false, image: "/images/games/the-last-lantern.webp" },
  { path: "news/fcai-gd-club-jam-3/", kind: "article", poster: false, image: "/images/story/a-community-partnership.webp" },
  { path: "news/brackeys-game-jam-2026-2/", kind: "article", poster: false, image: "/images/games/catastrophe.webp" },
  { path: "games/final-notice/", kind: "game", poster: false, image: "/images/games/final-notice/final-notice-cover.webp" },
  { path: "news/season-2-best-members/", kind: "article", poster: false, art: true },
];

const newsFacts: { path: string; image?: string; art?: boolean }[] = [
  { path: "news/season-2-best-members/", art: true },
  { path: "news/brackeys-game-jam-2026-2/", image: "/images/games/catastrophe.webp" },
  { path: "news/fcai-gd-club-jam-3/", image: "/images/story/a-community-partnership.webp" },
];


export function getMilestones(locale: Locale, messages: Messages): Milestone[] {
  return milestoneFacts.map((f, i) => ({
    ...messages.story.milestones[i],
    href: pageUrl(locale, f.path),
    cta: f.kind === "game" ? messages.story.exploreGame : messages.story.readArticle,
    poster: f.poster,
    image: f.image,
    art: f.art,
  }));
}

export function getNews(locale: Locale, messages: Messages): NewsItem[] {
  return newsFacts.map((f, i) => ({
    ...messages.story.news[i],
    href: pageUrl(locale, f.path),
    image: f.image,
    art: f.art,
  }));
}
