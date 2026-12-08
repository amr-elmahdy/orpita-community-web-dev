"use client";

import { useEffect, useState } from "react";
import Arrow from "../../shared/Arrow";
import type { NewsRow } from "@/content/news/rows";
import type { OverviewGame } from "@/content/games";
import SeasonRail from "./SeasonRail";
import SeasonGames from "./SeasonGames";
import SeasonJams from "./SeasonJams";
import SeasonPartners from "./SeasonPartners";
import SeasonNews from "./SeasonNews";
import SeasonBoard from "./SeasonBoard";
import SeasonBest from "./SeasonBest";
import SeasonNow, { type SeasonNowLinks } from "./SeasonNow";

/** One season, prepared by the page so this component stays free of content lookups. */
export interface SeasonView {
  number: number;
  label: string;
  range: string;
  badge: string;
  tagline: string;
  summary: string;
  notes: string[];
  members?: string;
  poster?: { src: string; width: number; height: number; alt: string; caption: string };
  board: { name: string; role: string; photo?: string; alt?: string; linkedin?: string }[];
  best: { name: string; note?: string; track?: string; poster?: string }[];
  games: { game: OverviewGame; note: string }[];
  jams: { name: string; entry: string; result: string; image: { src: string; width: number; height: number } }[];
  partners: { name: string; note: string }[];
  articles: NewsRow[];
}

const panelId = (n: number) => `season-panel-${n}`;
const tabId = (n: number) => `season-tab-${n}`;

/**
 * Season switcher: one large card per season, newest first, and one chapter per season below.
 * Every chapter stays in the HTML (inactive ones are hidden), so crawlers read the whole record
 * and the page works with the keyboard alone.
 */
export default function SeasonTabs({ locale, seasons, nowLinks }: { locale: string; seasons: SeasonView[]; nowLinks: SeasonNowLinks }) {
  // The page opens on the most recent finished season, not on the one still to come.
  const [open, setOpen] = useState((seasons.find((s) => s.badge !== "Next") ?? seasons[0])?.number ?? 1);
  // The opening switch runs the chapter animation; the first paint stays still.
  const [touched, setTouched] = useState(false);

  /* A link can name the season it wants: /seasons/?season=2 or /seasons/#season-2 opens that
     chapter on load, from a fresh tab, without a click. */
  useEffect(() => {
    const wanted = (): number => {
      const fromQuery = Number(new URLSearchParams(window.location.search).get("season"));
      if (fromQuery) return fromQuery;
      const fromHash = /^#season-(\d+)$/.exec(window.location.hash);
      return fromHash ? Number(fromHash[1]) : 0;
    };
    const apply = () => {
      const n = wanted();
      if (n && seasons.some((s) => s.number === n)) {
        setOpen(n);
        setTouched(true);
      }
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, [seasons]);

  const pick = (n: number) => {
    setTouched(true);
    setOpen(n);
  };

  return (
    <div className="sn-switch">
      <div className="wrap">
        <SeasonRail seasons={seasons} open={open} onPick={pick} />
      </div>

      {seasons.map((s) => (
        <section
          key={s.number}
          className={`sn-chapter${open === s.number ? " on" : ""}${touched && open === s.number ? " anim" : ""}`}
          id={panelId(s.number)}
          role="tabpanel"
          aria-labelledby={tabId(s.number)}
          hidden={open !== s.number}
          tabIndex={0}
        >
          <div className="wrap">
            <SeasonNow season={s} links={nowLinks} />
          </div>

          <SeasonGames season={s} />
          <SeasonJams season={s} />
          <SeasonPartners season={s} />
          <SeasonNews season={s} />
          <SeasonBoard season={s} />
          <SeasonBest season={s} />

          {s.number === 3 && (
            <div className="wrap">
              <a className="btn sn-join" href={`/${locale}/join/`}>
                Join the next season <Arrow />
              </a>
            </div>
          )}
        </section>
      ))}
    </div>
  );
}
