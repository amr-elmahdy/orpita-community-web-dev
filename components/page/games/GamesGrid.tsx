"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import Arrow from "../../Arrow";
import GamesSelect, { FilterIcon, GridIcon, SortIcon } from "./GamesSelect";
import { ExternalIcon, ItchIcon, PlatformIcon } from "../Icons";
import type { OverviewGame } from "./data";
import { num } from "./data";

type SortKey = "new" | "rating" | "plays" | "az";
type Kind = "all" | "jam" | "original";
type Labels = { platforms: Record<string, string>; sort: string; sortOptions: Record<SortKey, string>; filter: string; kinds: Record<Kind, string>; show: string; counts: string[]; plays: string; rating: string; view: string; play: string; empty: string; pages: string; page: string; prev: string; next: string };

const cmp: Record<SortKey, (a: OverviewGame, b: OverviewGame) => number> = {
  new: (a, b) => b.time - a.time,
  // Games without enough ratings come after the rated ones, newest first.
  rating: (a, b) => (b.rating?.value ?? -1) - (a.rating?.value ?? -1) || b.time - a.time,
  plays: (a, b) => b.plays - a.plays,
  az: (a, b) => a.title.localeCompare(b.title),
};

/** All games, with a genre filter and four sort orders. Cards glide to their new place (transform only). */
export default function GamesGrid({ items, labels }: { items: OverviewGame[]; labels: Labels }) {
  const [sort, setSort] = useState<SortKey>("new");
  const [kind, setKind] = useState<Kind>("all");
  const [count, setCount] = useState("6");
  const [page, setPage] = useState(0);
  const sorted = useMemo(() => items.filter((g) => kind === "all" || g.kind === kind).sort(cmp[sort]), [items, sort, kind]);
  const per = +count;
  const pages = Math.max(1, Math.ceil(sorted.length / per));
  const at = Math.min(page, pages - 1);
  const list = useMemo(() => sorted.slice(at * per, at * per + per), [sorted, at, per]);
  const go = (p: number) => {
    snapshot();
    setPage(p);
  };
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
        <GamesSelect label={labels.sort} icon={<SortIcon />} value={sort} options={(Object.keys(labels.sortOptions) as SortKey[]).map((k) => ({ value: k, label: labels.sortOptions[k] }))} onChange={(v) => { snapshot(); setSort(v); setPage(0); }} />
        <GamesSelect label={labels.filter} icon={<FilterIcon />} value={kind} options={(Object.keys(labels.kinds) as Kind[]).map((k) => ({ value: k, label: labels.kinds[k] }))} onChange={(v) => { snapshot(); setKind(v); setPage(0); }} />
        <GamesSelect label={labels.show} icon={<GridIcon />} value={count} options={labels.counts.map((c) => ({ value: c, label: c }))} onChange={(v) => { snapshot(); setCount(v); setPage(0); }} />
      </div>
      {list.length === 0 && <p className="gm-empty">{labels.empty}</p>}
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
      {pages > 1 && (
        <nav className="gm-pager" aria-label={labels.pages}>
          <button type="button" className="gm-pager-step" aria-label={labels.prev} disabled={at === 0} onMouseDown={(e) => e.preventDefault()} onClick={() => go(at - 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
          </button>
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" className={i === at ? "on" : undefined} aria-label={`${labels.page} ${i + 1}`} aria-current={i === at ? "page" : undefined} onMouseDown={(e) => e.preventDefault()} onClick={() => go(i)}>
              {i + 1}
            </button>
          ))}
          <button type="button" className="gm-pager-step" aria-label={labels.next} disabled={at === pages - 1} onMouseDown={(e) => e.preventDefault()} onClick={() => go(at + 1)}>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </button>
        </nav>
      )}
    </div>
  );
}
