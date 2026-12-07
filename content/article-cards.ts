import { articleCardMeta, articles, games } from "./index";
import type { GameNewsItem } from "./types";

/**
 * One card per article, for the "More articles" list. Game pages carry the card text of their own article;
 * the rest are built from the article's own data: its date comes from its publish date and its image and alt
 * from the card block in its JSON, so nothing here names a date or an image by hand.
 */
export function articleCards(): GameNewsItem[] {
  const cards = new Map<string, GameNewsItem>();
  for (const g of games) for (const n of g.news ?? []) cards.set(n.slug, n);
  for (const a of articles) {
    if (cards.has(a.slug)) continue;
    const t = a.text.en;
    const meta = articleCardMeta[a.slug];
    if (!meta) throw new Error(`Article "${a.slug}" has no card meta`);
    cards.set(a.slug, {
      slug: a.slug,
      date: meta.date,
      title: t.title,
      text: t.description,
      image: meta.image,
      alt: meta.alt,
    });
  }
  return [...cards.values()];
}
