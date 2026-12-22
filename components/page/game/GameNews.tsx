import type { GameNewsItem } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { newsRows } from "@/content/news/rows";
import NewsCard from "../../shared/NewsCard";
import NewsStrip from "../../shared/NewsStrip";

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
    /* The game's own card copy is English only, so the Arabic page takes the article's own Arabic title and summary. */
    return { article, copy: locale === "ar" ? { title: article.title, description: article.description, image: { src: item.image, alt: item.alt } } : { title: item.title, description: item.text, image: { src: item.image, alt: item.alt } } };
  });
  if (cards.length === 0) return null;
  return (
    <NewsStrip
      className="gp-game-news"
      title={locale === "ar" ? "الأخبار" : "News"}
      titleId="gp-news-title"
      cards={cards.map(({ article, copy }) => (
        <NewsCard key={article.slug} article={article} copy={copy} locale={locale} />
      ))}
    />
  );
}
