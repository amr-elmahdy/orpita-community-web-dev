"use client";

/** One rank record card: the wreath badge and the two lines under it.
    This is the card the game pages draw in their records strip, and the Join page draws the same
    card with a different line under it, so both come from here. */
import Wreath from "../page/game/Wreath";
import { formatNumber } from "@/lib/format";

export interface RecordCardItem {
  /** React key for the list this card sits in. */
  key: string;
  /** The word above the percentage, "Top". */
  topWord: string;
  /** Top percentage of the jam, as a whole number. */
  top: number;
  /** The rank itself. */
  rank: number;
  /** The bold line: a rating category on a game page, a game title on Join. */
  name: string;
  /** The quiet line under it: entries on a game page, jam and entries on Join. */
  detail: string;
}

/** Moves the glow on a record card with the pointer. */
const glow = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
  el.style.setProperty("--ry", `${(x - 0.5) * 12}deg`);
  el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
};
const unglow = (e: React.PointerEvent<HTMLElement>) => {
  e.currentTarget.style.setProperty("--ry", "0deg");
  e.currentTarget.style.setProperty("--rx", "0deg");
};

export default function RecordCard({ item }: { item: RecordCardItem }) {
  return (
    <li onPointerMove={glow} onPointerLeave={unglow}>
      <Wreath>
        <small>{item.topWord}</small>
        <b dir="ltr">{item.top}%</b>
        <em dir="ltr">#{formatNumber(item.rank)}</em>
      </Wreath>
      <span className="gp-record-name">{item.name}</span>
      <span className="gp-record-rank" dir="ltr">
        {item.detail}
      </span>
    </li>
  );
}
