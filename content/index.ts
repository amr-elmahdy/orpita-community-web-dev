import type { ArticleEntry, ArticleText, GameEntry, GameText } from "./types";
import gameJson from "./games/the-last-lantern.json";
import articleJson from "./news/fcai-gd-club-jam-3.json";

type Pair<T> = Record<"en" | "ar", T>;

// Pages built so far. Everything else still lives on the old site (see BUILT_PAGES in lib/site.ts).
export const games: GameEntry[] = [
  {
    slug: "the-last-lantern",
    title: "The Last Lantern",
    banner: { src: "/images/games/the-last-lantern/the-last-lantern-cover.webp", width: 960, height: 534, alt: "" },
    icon: "/images/games/the-last-lantern/sm-the-last-lantern-cover.webp",
    playUrl: "https://orpita-community.itch.io/the-last-lantern",
    // PREVIEW ONLY: borrowed Catastrophe trailer to test the video slot (Amr, Nov 25). Replace or remove when The Last Lantern has its own video.
    youtube: { id: "aeMZ6JtuBRQ", title: "Catastrophe, Cursed Casino Card Game (preview placeholder)", thumb: "/images/games/the-last-lantern/video-thumb.webp" },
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
