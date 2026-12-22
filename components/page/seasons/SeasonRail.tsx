"use client";

import { useRef, type KeyboardEvent } from "react";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/** The brand mark a season with no poster yet shows in its rail card. */
const BRAND_MARK = "/images/orpita.webp";

const tabId = (n: number) => `season-tab-${n}`;

/** "1 game", "4 games": the counts read as English, not as a number glued to a plural. */
const count = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * The season rail: one card per season, newest first, each a tab for the chapter below it. A card
 * carries the season's poster (or the brand mark until it has one), its state, its tagline, the
 * dates in mono and what the season holds. Three cards, keyboard driven, one ring on the open one.
 *
 * The rail does not stick. Measured at 1360 it is 403px tall, so pinning it would take 45% of a
 * 900px screen for the whole page and sit over the bands below; it scrolls with the page instead.
 */
export default function SeasonRail({ locale, seasons, open, onPick }: { locale: Locale; seasons: SeasonView[]; open: number; onPick: (n: number) => void }) {
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (from: number, step: number) => {
    const next = (from + step + seasons.length) % seasons.length;
    const target = seasons[next];
    if (!target) return;
    onPick(target.number);
    tabs.current[next]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      move(i, 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      move(i, -1);
    } else if (e.key === "Home") {
      e.preventDefault();
      const first = seasons[0];
      if (first) onPick(first.number);
      tabs.current[0]?.focus();
    } else if (e.key === "End") {
      e.preventDefault();
      const last = seasons[seasons.length - 1];
      if (last) onPick(last.number);
      tabs.current[seasons.length - 1]?.focus();
    }
  };

  /* The rail's one meta line: the dates, then the counts joined the way the card prints them. */
  const words =
    locale === "ar"
      ? ({ game: ["لعبة", "ألعاب"], jam: ["جام", "جامز"], read: ["مقالة", "مقالات"] } as const)
      : ({ game: ["game", "games"], jam: ["jam", "jams"], read: ["read", "reads"] } as const);
  const countsOf = (s: (typeof seasons)[number]) =>
    [
      s.games.length > 0 ? count(s.games.length, words.game[0], words.game[1]) : "",
      s.jams.length > 0 ? count(s.jams.length, words.jam[0], words.jam[1]) : "",
      s.articles.length > 0 ? count(s.articles.length, words.read[0], words.read[1]) : "",
    ]
      .filter(Boolean)
      .join(" · ");

  return (
    <div className="sn-rail" role="tablist" aria-label={locale === "ar" ? "السيزونات" : "Seasons"}>
      {seasons.map((s, i) => (
        <button
          key={s.number}
          ref={(el) => {
            tabs.current[i] = el;
          }}
          type="button"
          role="tab"
          id={tabId(s.number)}
          aria-selected={open === s.number}
          aria-controls={`season-panel-${s.number}`}
          tabIndex={open === s.number ? 0 : -1}
          className={open === s.number ? "sn-pick on" : "sn-pick"}
          onClick={() => onPick(s.number)}
          onKeyDown={(e) => onKey(e, i)}
        >
          <span className="sn-pick-cover">
            {s.poster ? (
              <img
                className="sn-pick-poster"
                src={s.poster.src}
                width={s.poster.width}
                height={s.poster.height}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <img className="sn-pick-mark" src={BRAND_MARK} width={686} height={669} alt="" aria-hidden="true" loading="lazy" decoding="async" />
            )}
            <span className={s.state === "upcoming" ? "sn-badge next" : "sn-badge"}>{s.badge}</span>
          </span>
          <span className="sn-pick-body">
            <span className="sn-pick-title">{s.label}</span>
            <span className="sn-pick-tag">{s.tagline}</span>
            <span className="sn-pick-meta">
              <span className="sn-pick-when">{s.range}</span>
              <span className="sn-pick-counts">{countsOf(s)}</span>
            </span>
          </span>
        </button>
      ))}
    </div>
  );
}
