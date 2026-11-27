"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Arrow from "../../Arrow";
import { ExternalIcon, ItchIcon, PlatformIcon } from "../Icons";
import type { OverviewGame } from "./data";
import { num } from "./data";

type SortKey = "new" | "rating" | "plays" | "az";
type Labels = { platforms: Record<string, string>; sort: string; sortOptions: Record<SortKey, string>; filter: string; all: string; plays: string; rating: string; view: string; play: string; none: string };

const cmp: Record<SortKey, (a: OverviewGame, b: OverviewGame) => number> = {
  new: (a, b) => b.time - a.time,
  // Games without enough ratings come after the rated ones, newest first.
  rating: (a, b) => (b.rating?.value ?? -1) - (a.rating?.value ?? -1) || b.time - a.time,
  plays: (a, b) => b.plays - a.plays,
  az: (a, b) => a.title.localeCompare(b.title),
};

/** All games, with a genre filter and four sort orders. Cards glide to their new place (transform only). */
export default function GamesGrid({ items, genres, labels }: { items: OverviewGame[]; genres: string[]; labels: Labels }) {
  const [sort, setSort] = useState<SortKey>("new");
  const [genre, setGenre] = useState<string | null>(null);
  const list = useMemo(() => items.filter((g) => !genre || g.badges[0] === genre).sort(cmp[sort]), [items, sort, genre]);
  const refs = useRef(new Map<string, HTMLElement>());
  const before = useRef(new Map<string, DOMRect>());

  const snapshot = () => {
    before.current = new Map();
    refs.current.forEach((el, k) => before.current.set(k, el.getBoundingClientRect()));
  };
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !before.current.size) return;
    refs.current.forEach((el, k) => {
      const a = before.current.get(k);
      if (!a || !el.animate) return;
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    });
    before.current = new Map();
  }, [list]);

  const keys = Object.keys(labels.sortOptions) as SortKey[];
  return (
    <div className="gm-all">
      <div className="gm-tools">
        <div className="gm-chipset" role="group" aria-label={labels.filter}>
          {[null, ...genres].map((g) => (
            <button key={g ?? "all"} type="button" className={g === genre ? "on" : undefined} aria-pressed={g === genre} onMouseDown={(e) => e.preventDefault()} onClick={() => { snapshot(); setGenre(g); }}>
              {g ?? labels.all}
            </button>
          ))}
        </div>
        <div className="gm-chipset gm-sort" role="group" aria-label={labels.sort}>
          <span>{labels.sort}</span>
          {keys.map((k) => (
            <button key={k} type="button" className={k === sort ? "on" : undefined} aria-pressed={k === sort} onMouseDown={(e) => e.preventDefault()} onClick={() => { snapshot(); setSort(k); }}>
              {labels.sortOptions[k]}
            </button>
          ))}
        </div>
      </div>
      <ul className="gm-grid">
        {list.map((g) => (
          <li key={g.slug} ref={(el) => { if (el) refs.current.set(g.slug, el); else refs.current.delete(g.slug); }}>
            <article className="gm-card glass">
              <div className="gm-card-media">
                <img src={g.banner.src} width={g.banner.width} height={g.banner.height} alt="" loading="lazy" decoding="async" />
                <img className="gm-card-icon" src={g.icon} width={56} height={56} alt="" />
              </div>
              <div className="gm-card-body">
                <h3>
                  <a href={g.gameHref}>{g.title}</a>
                </h3>
                <p className="gm-card-sum">{g.summary}</p>
                <div className="gm-slide-meta">
                  <ul className="gp-badges">
                    {g.badges.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                  <span className="gp-platforms">
                    {g.platforms.map((p) => (
                      <PlatformIcon key={p} platform={p} label={labels.platforms[p]} />
                    ))}
                  </span>
                </div>
                <p className="gm-card-stats">
                  <span>
                    <b>{num(g.plays)}</b> {labels.plays}
                  </span>
                  {g.rating && (
                    <span>
                      <b>{g.rating.value.toFixed(1)}</b> {labels.rating}
                    </span>
                  )}
                  <span className="gm-card-jam">{g.jam}</span>
                </p>
                <div className="gm-card-actions">
                  <span className="gm-card-view">
                    {labels.view} <Arrow />
                  </span>
                  <a className="gm-card-play" href={g.playUrl} target="_blank" rel="noopener noreferrer">
                    <ItchIcon /> {labels.play} <ExternalIcon />
                  </a>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
