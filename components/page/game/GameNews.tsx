import type { GameNewsItem } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import NewsSection from "../../shared/NewsSection";

/** Articles about this game, in the same card style as the home page news. */
export default function GameNews({ items, locale, messages }: { items: GameNewsItem[]; locale: Locale; messages: Messages }) {
  return <NewsSection titleId="gp-news-title" title="News" items={items} locale={locale} messages={messages} className="gp-game-news" />;
}
