import { games } from "./games";

export { games } from "./games";

/**
 * The articles. Their data lives in content/news/: one JSON per article, listed in
 * content/news/index.ts, which is the only place that knows the slugs, the order, the
 * dates, the images and which articles are featured.
 */
export { articles, articleCardMeta, featuredArticles, getArticle, longMonthYear, publishedTime, shortMonthYear } from "./news";
export type { ArticleCardMeta, ArticleFile } from "./news";

export const getGame = (slug: string) => games.find((g) => g.slug === slug);
