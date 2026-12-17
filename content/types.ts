import type { Locale } from "@/i18n/config";

/** Building blocks shared by game pages and article pages. Add a block type here, then render it in components/page/blocks/Blocks.tsx. */
export type Block =
  | { type: "text"; kicker?: string; heading: string; quote?: string; paragraphs: string[]; list?: string[] }
  | { type: "cards"; heading: string; items: { title: string; text: string }[] }
  | { type: "gallery"; heading: string; images: Img[] }
  | { type: "figures"; images: Img[] }
  | { type: "quote"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "people"; people: { name: string; initials: string; role: string }[] }
  | { type: "callout"; heading: string; paragraphs: string[] }
  | { type: "image"; image: Img }
  | { type: "photos"; images: Img[]; credit?: string; video?: { id: string; title: string; thumb: string } }
  | { type: "cta"; heading?: string; text?: string; label: string; href: string; external?: boolean; source?: Link }
  | { type: "facts"; facts: { label: string; value: string; sub?: string }[] }
  | { type: "keys"; heading: string; items: { key: string; action: string }[] }
  | { type: "stats"; heading: string; items: { value: string; label: string }[]; note?: string }
  | { type: "quotes"; heading: string; items: { text: string; who: string }[]; note?: string }
  | { type: "team"; heading: string; note?: string; groups: { title: string; people: { name: string; role?: string }[] }[] };

export interface Img {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
}

export interface JamResult {
  name: string;
  /** The game's submission page on the jam site. */
  url: string;
  /** Number of entries ranked in the jam. */
  entries: number;
  /** Overall rank in the jam (from the jam's published results). Score is not published, so none is shown. */
  overall?: { rank: number };
  /** Keys of m.games.categories. Score is the jam's raw score out of 5. */
  categories: { key: string; rank: number; score: number }[];
}

export interface GameText {
  /** Jam or event the game was made for, shown above the title in the popup. */
  jam: string;
  /** Short forms for the home page slideshow and dossier; the full jam name is `jam`. */
  card: { jam: string; brief: string; lead: string; published: string; emptyJamNote: string };
  tagline: string;
  /** Genre badges under the title. */
  badges: string[];
  /** Longer text for search results and link previews. */
  description: string;
  /** Two-line summary under the gallery. */
  summary: string;
  /** Full description shown in the Game info popup: story, how it works, controls. */
  about: Block[];
  /** Alt text for each gallery image, in order. */
  alts: string[];
  info: { published: string; updated?: string; developers: string };
}

/** One game page. Text lives per language; ids, images and links are shared. */
/** One person in a credits column. `rank` shows a small badge next to the name. */
export interface Credit {
  name: string;
  rank?: "Head" | "Vice Head" | "Lead";
}
interface CreditGroup {
  role: string;
  people: Credit[];
}
export interface GameCredits {
  /** Shown above the role columns. Omitted when the list names no one for it. */
  ceo?: { name: string; title: string; note?: string };
  groups: CreditGroup[];
  source?: string;
}

/** A news card for the game page (same card style as the home page news). English text. */
export interface GameNewsItem {
  /** Article path under /news/, e.g. "gmtk-game-jam-2026". */
  slug: string;
  date: string;
  title: string;
  text: string;
  image: string;
  alt: string;
}

export interface GameEntry {
  slug: string;
  title: string;
  banner: Img;
  icon: string;
  playUrl: string;
  /** Slug of the story article. Hidden when null. */
  articleSlug: string | null;
  /** Download size in MB for downloadable builds. Leave out for browser-only games. */
  sizeMb?: { windows?: number; android?: number };
  /** YouTube video id, shown as the first gallery item. */
  youtube?: { id: string; title: string; thumb: string };
  gallery: Omit<Img, "alt">[];
  /** Jam results for the Ratings section. Left out when the game was not entered in a jam. */
  jam?: JamResult;
  /** Set to false for games without a story (arcade, puzzle): the Story rating is then hidden. Default true. */
  hasStory?: boolean;
  /** Team credits for the Credits section. */
  credits?: GameCredits;
  /** Articles about this game, shown in the News section. */
  news?: GameNewsItem[];
  text: Record<Locale, GameText>;
}

interface Link {
  label: string;
  href: string;
  external?: boolean;
}

export interface ArticleText {
  title: string;
  subtitle: string;
  description: string;
  blocks: Block[];
  /** Old-format call to action; new articles use a "cta" block instead. */
  cta?: Link;
  source?: Link;
}

/** What an article is: a development log, an event we took part in or covered, one of our games, or news about Orpita itself. */
export type ArticleType = "devlog" | "event" | "games" | "orpita-updates";

export interface ArticleEntry {
  slug: string;
  hero: Img;
  /** When the article was published. The crawler and the structured data read this. */
  published: string;
  /** The date the piece is about: the event date. This is the date every surface displays. */
  eventDate: string;
  /** Optional object-position for the hero image, so the title side can avoid the part that matters. */
  heroFocus?: string;
  type: ArticleType;
  /** Orpita season the article belongs to. Leave out for work outside any season (for example work by individual team members). */
  season?: 1 | 2 | 3;
  text: Record<Locale, ArticleText>;
}

/** Where a game runs. */
export type Platform = "Browser" | "Windows" | "Android" | "iOS";

/** Language-independent facts about one game: images, platforms, plays, rating, jam ranks. */
export interface GameFacts {
  slug: string;
  image: string;
  /** Slug of the article that tells this game's story, or null. */
  story: string | null;
  platforms: Platform[];
  /** The jam numbers, the one copy: entry.ts reads this and results is derived from it. Its `name` is
   * read by the Ratings section: the category list's aria-label and the "overall in ..." line. */
  jamResult?: JamResult;
  /** [category, rank, total entries] for the top categories, derived from jam. */
  results: [category: string, rank: number, total: number][];
  gameId: number;
  playCount: number;
  rating: { value: number; count: number } | null;
}
