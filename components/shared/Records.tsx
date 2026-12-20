/** The records strip: a small title, the rank cards, and an optional source line.
    The game pages use it for jam results, the Join page for the same results told as games
    rather than categories. Layout and classes are the game page's own .gp-records block. */
import RecordCard, { type RecordCardItem } from "./RecordCard";
import { WreathSprite } from "../page/game/Wreath";

export default function Records({ title, items, footer }: { title: string; items: RecordCardItem[]; footer?: React.ReactNode }) {
  if (!items.length) return null;
  return (
    <div className="gp-records">
      <WreathSprite />
      <h3 className="gp-records-title">{title}</h3>
      <ul>
        {items.map((item) => (
          <RecordCard key={item.key} item={item} />
        ))}
      </ul>
      {footer ? <p>{footer}</p> : null}
    </div>
  );
}
