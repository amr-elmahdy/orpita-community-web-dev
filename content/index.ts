import type { Locale } from "@/i18n/config";
import { games } from "./games";
import type { ArticleEntry, ArticleText } from "./types";
import articleJson from "./news/fcai-gd-club-jam-3.json";
import gmtkJson from "./news/gmtk-game-jam-2026.json";
import brackeysJson from "./news/brackeys-game-jam-2026-2.json";
import miniJson from "./news/orpita-mini-game-jam-2026.json";
import joinedJson from "./news/gmtk-game-jam-2025.json";

export { games } from "./games";

/** Per-language text map. One language today, so this is a single-entry record. */
type LocalizedText<T> = Record<Locale, T>;

type ArticleJson = { hero: string; published: string; text: unknown };
const article = (slug: string, j: ArticleJson, width: number, height: number, meta: Pick<ArticleEntry, "kind" | "season">): ArticleEntry => ({
  slug,
  ...meta,
  hero: { src: j.hero, width, height, alt: "" },
  published: j.published,
  text: j.text as LocalizedText<ArticleText>,
});

export const articles: ArticleEntry[] = [
  article("fcai-gd-club-jam-3", articleJson, 720, 540, { kind: "event", season: 2 }),
  article("gmtk-game-jam-2026", gmtkJson, 960, 540, { kind: "devlog", season: 2 }),
  article("brackeys-game-jam-2026-2", brackeysJson, 960, 480, { kind: "game-update", season: 2 }),
  article("orpita-mini-game-jam-2026", miniJson, 960, 540, { kind: "event", season: 2 }),
  article("gmtk-game-jam-2025", joinedJson, 1080, 1080, { kind: "event", season: 1 }),
];

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
export const getArticle = (slug: string) => articles.find((a) => a.slug === slug);
