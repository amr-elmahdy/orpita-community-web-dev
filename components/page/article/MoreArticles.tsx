import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { articleCards } from "@/content/article-cards";
import NewsSection from "../../shared/NewsSection";

/** The other articles, in the same card style as the game page News section. */
export default function MoreArticles({ current, locale, messages }: { current: string; locale: Locale; messages: Messages }) {
  const items = articleCards().filter((c) => c.slug !== current);
  return <NewsSection titleId="ar-more-title" title="More articles" items={items} locale={locale} messages={messages} className="ar-more" />;
}
