import type { ArticleEntry, ArticleText, GameEntry, GameText } from "./types";
import gameJson from "./games/the-last-lantern.json";
import articleJson from "./news/fcai-gd-club-jam-3.json";

type Pair<T> = Record<"en" | "ar", T>;

// Pages built so far. Everything else still lives on the old site (see BUILT_PAGES in lib/site.ts).
export const games: GameEntry[] = [
  {
    slug: "the-last-lantern",
    title: "The Last Lantern",
    cover: { src: "/images/games/the-last-lantern/the-last-lantern-cover.webp", width: 960, height: 534, alt: "" },
    icon: "/images/games/the-last-lantern/sm-the-last-lantern-cover.webp",
    playUrl: "https://orpita-community.itch.io/the-last-lantern",
    articleSlug: "gmtk-game-jam-2026",
    text: gameJson as unknown as Pair<GameText>,
  },
];

export const articles: ArticleEntry[] = [
  {
    slug: "fcai-gd-club-jam-3",
    hero: { src: articleJson.hero, width: 720, height: 540, alt: "" },
    published: articleJson.published,
    text: articleJson.text as unknown as Pair<ArticleText>,
  },
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
