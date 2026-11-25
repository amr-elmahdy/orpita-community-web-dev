import type { Locale } from "@/i18n/config";

/** Building blocks shared by game pages and article pages. Add a block type here, then render it in components/page/Blocks.tsx. */
export type Block =
  | { type: "text"; heading: string; quote?: string; paragraphs: string[]; list?: string[] }
  | { type: "cards"; heading: string; items: { title: string; text: string }[] }
  | { type: "gallery"; heading: string; images: Img[] }
  | { type: "figures"; images: Img[] }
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

export interface GameText {
  kicker: string;
  tagline: string;
  description: string;
  facts: [label: string, value: string][];
  blocks: Block[];
}

/** One game page. Text lives per language; ids, images and links are shared. */
export interface GameEntry {
  slug: string;
  title: string;
  cover: Img;
  icon: string;
  playUrl: string;
  /** Slug of the related news article, linked to the new or old site depending on what is built. */
  articleSlug: string | null;
  text: Record<Locale, GameText>;
}

export interface Link {
  label: string;
  href: string;
  external?: boolean;
}

export interface ArticleText {
  title: string;
  subtitle: string;
  description: string;
  blocks: Block[];
  cta: Link;
  source?: Link;
}

export interface ArticleEntry {
  slug: string;
  hero: Img;
  published: string;
  text: Record<Locale, ArticleText>;
}
