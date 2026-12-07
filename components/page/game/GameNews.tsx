import type { GameNewsItem } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";

/** Articles about this game, in the news card the index uses. */
export default function GameNews({ items, locale }: { items: GameNewsItem[]; locale: Locale }) {
  const rows = newsRows(locale).filter((row) => items.some((item) => item.slug === row.slug));
  if (rows.length === 0) return null;
  return (
    <section className="gp-news journey-news gp-game-news" aria-labelledby="gp-news-title">
      <div className="wrap">
        <h2 id="gp-news-title">News</h2>
        <div className="news">
          {rows.map((row) => (
            <NewsCard key={row.slug} article={row} />
          ))}
        </div>
      </div>
    </section>
  );
}
