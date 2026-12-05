import type { Locale } from "@/i18n/config";
import type { ArticleEntry, ArticleText, GameEntry, GameText } from "./types";
import gameJson from "./games/the-last-lantern.json";
import { moreGames } from "./more-games";
import articleJson from "./news/fcai-gd-club-jam-3.json";
import gmtkJson from "./news/gmtk-game-jam-2026.json";
import brackeysJson from "./news/brackeys-game-jam-2026-2.json";
import miniJson from "./news/orpita-mini-game-jam-2026.json";
import joinedJson from "./news/gmtk-game-jam-2025.json";

/** Per-language text map. One language today, so this is a single-entry record. */
type LocalizedText<T> = Record<Locale, T>;

// Pages built so far. Everything else still lives on the old site (see BUILT_PAGES in lib/site.ts).
export const games: GameEntry[] = [
  {
    slug: "the-last-lantern",
    title: "The Last Lantern",
    banner: { src: "/images/games/the-last-lantern/the-last-lantern-cover.webp", width: 960, height: 540, alt: "" },
    icon: "/images/games/the-last-lantern/sm-the-last-lantern-cover.webp",
    playUrl: "https://orpita-community.itch.io/the-last-lantern",
    // The video Amr sent on 5 Dec 2026 (unlisted on the channel). It shows first in the gallery.
    youtube: { id: "uX4JHDtfD9s", title: "The Last Lantern", thumb: "/images/games/the-last-lantern/video-thumb.webp" },
    articleSlug: "gmtk-game-jam-2026",
    jam: {
      name: "GMTK Game Jam 2026",
      url: "https://itch.io/jam/gmtk-jam-2026/rate/4821363",
      entries: 10514,
      overall: { rank: 569 }, // 569 of 10,514 = 5.4%, shown as Top 5% (Amr, from the jam ratings spreadsheet)
      ratings: 94,
      categories: [
        { key: "Narrative", rank: 312, score: 3.957 },
        { key: "Audio", rank: 656, score: 3.702 },
        { key: "Artwork", rank: 832, score: 4.117 },
        { key: "Enjoyment", rank: 2257, score: 3.436 },
        { key: "Creativity", rank: 2304, score: 3.734 },
      ],
    },
    gallery: [1, 2, 3, 4].map((n) => ({
      src: `/images/games/the-last-lantern/the-last-lantern-screen${n}.webp`,
      width: 1280,
      height: [720, 715, 723, 711][n - 1],
    })),
    // Names and roles as listed on the game's itch.io page ("Created by Orpita Game Community"), Nov 26, 2026.
    credits: {
      ceo: { name: "Amr Elmahdy", title: "CEO", note: "Community Founder" },
      groups: [
        { role: "Game Design", people: [{ name: "Norhan Amr", rank: "Head" }, { name: "Jana Hamdy" }, { name: "Maya Ahmed" }, { name: "Lama Mohammed" }] },
        { role: "Game Art", people: [{ name: "Esraa Adel", rank: "Head" }, { name: "Menna Alla Mamdouh", rank: "Vice Head" }, { name: "Esraa Anas" }, { name: "Bassam Tello" }, { name: "Mayar Mahamad" }] },
        { role: "Game Development", people: [{ name: "Mohamed Nasser", rank: "Lead" }, { name: "Omar Tantawy" }, { name: "Kerollos Nabil" }, { name: "Amr Abdalla" }] },
        { role: "Audio", people: [{ name: "Abanoob Nabil", rank: "Lead" }, { name: "Jana Hamdy" }, { name: "Maya Ahmed" }] },
      ],
    },
    // Articles tagged with this game on the site (game: 'the-last-lantern' in the article list). Card text from that article.
    news: [
      {
        slug: "gmtk-game-jam-2026",
        date: "Aug 2026",
        title: "GMTK Game Jam 2026: The Last Lantern",
        text: "The Last Lantern placed #569 out of 10,000+ entries at GMTK Game Jam 2026, around the top 5.5%, and was played by more than 200 people.",
        image: "/images/games/the-last-lantern/the-last-lantern-cover.webp",
        alt: "The Last Lantern",
      },
    ],
    text: gameJson as unknown as LocalizedText<GameText>,
  },
  ...moreGames,
];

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
