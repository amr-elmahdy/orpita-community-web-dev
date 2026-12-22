import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";
import NewsStrip from "../../shared/NewsStrip";

/** The other articles, in the news card the index uses. */
export default function MoreArticles({ current, locale }: { current: string; locale: Locale }) {
  /* Three at most: one full row, never a leftover card with dead space beside it. */
  const items = newsRows(locale).filter((row) => row.slug !== current).slice(0, 3);
  if (items.length === 0) return null;
  return (
    <NewsStrip
      className="ar-more"
      title={locale === "ar" ? "مقالات تانية" : "More articles"}
      titleId="ar-more-title"
      cards={items.map((row) => (
        <NewsCard key={row.slug} article={row} locale={locale} />
      ))}
    />
  );
}
