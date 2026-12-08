import type { GameNewsItem } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";

/**
 * Articles about this game, in the news card the index uses. The game page authors its own title
 * and summary for each card, so those win; the row supplies the link, the image, the chips and the
 * date. A slug with no article is a typo in content/games, and it stops the build here.
 */
export default function GameNews({ items, locale }: { items: GameNewsItem[]; locale: Locale }) {
  const rows = newsRows(locale);
  const cards = items.map((item) => {
    const article = rows.find((row) => row.slug === item.slug);
    if (!article) throw new Error(`GameNews: no article in content/news for slug "${item.slug}"`);
    return { article, copy: { title: item.title, description: item.text, image: { src: item.image, alt: item.alt } } };
  });
  if (cards.length === 0) return null;
  return (
    <section className="gp-news journey-news gp-game-news" aria-labelledby="gp-news-title">
      <div className="wrap">
        <h2 id="gp-news-title">News</h2>
        <div className="news">
          {cards.map(({ article, copy }) => (
            <NewsCard key={article.slug} article={article} copy={copy} />
          ))}
        </div>
      </div>
    </section>
  );
}
