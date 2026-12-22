/** The records strip: a small title, the rank cards, and an optional source line.
    The game pages use it for jam results, the Join page for the same results told as games
    rather than categories. Layout and classes are the game page's own .gp-records block. */
import RecordCard, { type RecordCardItem } from "./RecordCard";
import { WreathSprite } from "../page/game/Wreath";
import type { Locale } from "@/i18n/config";

export default function Records({ title, items, footer, locale = "en" }: { title: string; items: RecordCardItem[]; footer?: React.ReactNode; locale?: Locale }) {
  if (!items.length) return null;
  return (
    <div className="gp-records">
      <WreathSprite />
      <h3 className="gp-records-title">{title}</h3>
      <ul>
        {items.map((item) => (
          <RecordCard key={item.key} item={item} locale={locale} />
        ))}
      </ul>
      {footer ? <p>{footer}</p> : null}
    </div>
  );
}
