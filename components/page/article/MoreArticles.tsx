import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";
import NewsStrip from "../../shared/NewsStrip";

/** The other articles, in the news card the index uses. */
export default function MoreArticles({ current, locale }: { current: string; locale: Locale }) {
  const items = newsRows(locale).filter((row) => row.slug !== current);
  if (items.length === 0) return null;
  return (
    <NewsStrip
      className="ar-more"
      title="More articles"
      titleId="ar-more-title"
      cards={items.map((row) => (
        <NewsCard key={row.slug} article={row} />
      ))}
    />
  );
}
