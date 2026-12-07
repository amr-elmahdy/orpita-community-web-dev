import type { Credit, GameNewsItem, JamResult } from "../types";
import { articleCardMeta, getArticle } from "../news";

/** Helpers shared by the per-game entries, kept out of each file. */
export const icon = (slug: string) => `/images/games/${slug}/sm-${slug}-cover.webp`;
export const ceo = {"name":"Amr Elmahdy","title":"CEO","note":"Community Founder"};
export const groups = (g: { role: string; people: Credit[] }[]) => g;

/** The three best jam categories, as the home dossier lists them: [category, rank, total entries]. */
export const topResults = (jam: JamResult) =>
  jam.categories
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map((c) => [c.key, c.rank, jam.entries] as [string, number, number]);

/**
 * The card a game page shows for its article. The slug, the date and the title come from the
 * article file in content/news, so retitling or republishing an article cannot leave a stale
 * card behind a game page. The short line, the image and its alt are the game's own: they
 * describe the game, not the article.
 */
export const newsCard = (slug: string, own: Pick<GameNewsItem, "text" | "image" | "alt">): GameNewsItem => {
  const meta = articleCardMeta[slug];
  const article = getArticle(slug);
  if (!meta || !article) throw new Error(`No article "${slug}" in content/news`);
  return { slug, date: meta.date, title: article.text.en.title, ...own };
};
