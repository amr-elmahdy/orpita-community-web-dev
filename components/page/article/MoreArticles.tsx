import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";

/** The other articles, in the news card the index uses. */
export default function MoreArticles({ current, locale }: { current: string; locale: Locale }) {
  const items = newsRows(locale).filter((row) => row.slug !== current);
  if (items.length === 0) return null;
  return (
    <section className="gp-news journey-news ar-more" aria-labelledby="ar-more-title">
      <div className="wrap">
        <h2 id="ar-more-title">More articles</h2>
        <div className="news">
          {items.map((row) => (
            <NewsCard key={row.slug} article={row} />
          ))}
        </div>
      </div>
    </section>
  );
}
