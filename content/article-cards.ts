import { articles, games } from "./index";
import type { GameNewsItem } from "./types";

/**
 * One card per article, for the "More articles" list. Game pages carry the card text of their own article;
 * the FCAI article has no game, so its card is built from its own page.
 */
export function articleCards(): GameNewsItem[] {
  const cards = new Map<string, GameNewsItem>();
  for (const g of games) for (const n of g.news ?? []) cards.set(n.slug, n);
  for (const a of articles) {
    if (cards.has(a.slug)) continue;
    const t = a.text.en;
    cards.set(a.slug, {
      slug: a.slug,
      date: t.subtitle.replace("August", "Aug"),
      title: t.title,
      text: t.description,
      image: "/images/story/a-community-partnership.webp",
      alt: "A community partnership",
    });
  }
  return [...cards.values()];
}
