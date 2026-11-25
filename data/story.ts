import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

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
  { path: "news/orpita-joined-gmtk2025/", kind: "article", poster: false, image: "/images/games/one-more-day.webp" },
  { path: "news/end-of-season-1/", kind: "article", poster: true, image: "/images/story/season-1-training-certificates-poster.webp" },
  { path: "news/season-2-new-members/", kind: "article", poster: true, image: "/images/story/orpita-recruitment-announcement.webp" },
  { path: "news/one-year-in-orbit/", kind: "article", poster: false, image: "/images/story/one-year-in-orbit.webp" },
  { path: "news/orpita-x-paradox/", kind: "article", poster: false, image: "/images/story/orpita-x-paradox.webp" },
  { path: "news/orpita-mini-game-jam-2026/", kind: "article", poster: false, image: "/images/games/rewind.webp" },
  { path: "games/the-last-lantern/", kind: "game", poster: false, image: "/images/games/the-last-lantern.webp" },
  { path: "news/fcai-gd-club-jam-3/", kind: "article", poster: false, image: "/images/story/a-community-partnership.webp" },
  { path: "news/brackeys-game-jam-2026-2/", kind: "article", poster: false, image: "/images/games/catastrophe.webp" },
  { path: "games/final-notice/", kind: "game", poster: false, image: "/images/games/final-notice.webp" },
  { path: "news/season-2-best-members/", kind: "article", poster: false, art: true },
];

const newsFacts: { path: string; image?: string; art?: boolean }[] = [
  { path: "news/season-2-best-members/", art: true },
  { path: "news/brackeys-game-jam-2026-2/", image: "/images/games/catastrophe.webp" },
  { path: "news/fcai-gd-club-jam-3/", image: "/images/story/a-community-partnership.webp" },
];

const at = (locale: Locale, path: string) => `${SITE.origin}/${locale}/${path}`;

export function getMilestones(locale: Locale, m: Messages): Milestone[] {
  return milestoneFacts.map((f, i) => ({
    ...m.story.milestones[i],
    href: at(locale, f.path),
    cta: f.kind === "game" ? m.story.exploreGame : m.story.readArticle,
    poster: f.poster,
    image: f.image,
    art: f.art,
  }));
}

export function getNews(locale: Locale, m: Messages): NewsItem[] {
  return newsFacts.map((f, i) => ({
    ...m.story.news[i],
    href: at(locale, f.path),
    image: f.image,
    art: f.art,
  }));
}
