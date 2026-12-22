"use client";

/** One rank record card: the wreath badge and the two lines under it.
    This is the card the game pages draw in their records strip, and the Join page draws the same
    card with a different line under it, so both come from here. */
import Wreath from "../page/game/Wreath";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/i18n/config";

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

/** Moves the light on a record card with the pointer. The card itself does not tilt: only the
    gradient in .gp-records li:before follows, through --mx and --my. */
const glow = (e: React.PointerEvent<HTMLElement>) => {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width;
  const y = (e.clientY - r.top) / r.height;
  el.style.setProperty("--mx", `${x * 100}%`);
  el.style.setProperty("--my", `${y * 100}%`);
};

export default function RecordCard({ item, locale = "en" }: { item: RecordCardItem; locale?: Locale }) {
  return (
    <li onPointerMove={glow}>
      <Wreath>
        <small>{item.topWord}</small>
        <b dir="ltr">{item.top}%</b>
        <em dir="ltr">#{formatNumber(item.rank)}</em>
      </Wreath>
      <span className="gp-record-name">{item.name}</span>
      <span className="gp-record-rank" dir={locale === "ar" ? "rtl" : "ltr"}>
        {item.detail}
      </span>
    </li>
  );
}
