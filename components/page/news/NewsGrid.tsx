"use client";

import { useMemo, useState } from "react";
import Arrow from "../../shared/Arrow";
import Pager from "../../shared/Pager";
import { useFlip } from "../../shared/useFlip";
import Select, { CalendarIcon, FilterIcon, GridIcon, SortIcon } from "../../shared/Select";
import type { NewsRow } from "./data";
import { KIND_LABELS, seasonLabel } from "./data";

type Sort = "new" | "old";
type Kind = "all" | NewsRow["kind"];
type Season = "all" | "1" | "2" | "none";

const SORTS: { value: Sort; label: string }[] = [
  { value: "new", label: "Newest first" },
  { value: "old", label: "Oldest first" },
];
const KINDS: { value: Kind; label: string }[] = [{ value: "all", label: "All types" }, ...(Object.keys(KIND_LABELS) as NewsRow["kind"][]).map((k) => ({ value: k, label: KIND_LABELS[k] }))];
const SEASONS: { value: Season; label: string }[] = [
  { value: "all", label: "All seasons" },
  { value: "1", label: "Season 1" },
  { value: "2", label: "Season 2" },
  { value: "none", label: "No season" },
];
const COUNTS = ["3", "6", "9", "12"];

/** All news: sort, type and season filters, page size and pagination. */
export default function NewsGrid({ items }: { items: NewsRow[] }) {
  const [sort, setSort] = useState<Sort>("new");
  const [kind, setKind] = useState<Kind>("all");
  const [season, setSeason] = useState<Season>("all");
  const [count, setCount] = useState("6");
  const [page, setPage] = useState(0);
  const sorted = useMemo(
    () =>
      items
        .filter((a) => (kind === "all" || a.kind === kind) && (season === "all" || (season === "none" ? !a.season : a.season === +season)))
        .sort((a, b) => (sort === "new" ? b.time - a.time : a.time - b.time)),
    [items, sort, kind, season],
  );
  const per = +count;
  const pages = Math.max(1, Math.ceil(sorted.length / per));
  const at = Math.min(page, pages - 1);
  const list = sorted.slice(at * per, at * per + per);
  const { snapshot, track } = useFlip(list);
  const reset = <T,>(set: (v: T) => void) => (v: T) => {
    snapshot();
    set(v);
    setPage(0);
  };
  return (
    <div className="gm-all">
      <div className="gm-tools">
        <Select label="Sort" icon={<SortIcon />} value={sort} options={SORTS} onChange={reset(setSort)} />
        <Select label="Type" icon={<FilterIcon />} value={kind} options={KINDS} onChange={reset(setKind)} />
        <Select label="Season" icon={<CalendarIcon />} value={season} options={SEASONS} onChange={reset(setSeason)} />
        <Select label="Per page" icon={<GridIcon />} value={count} options={COUNTS.map((c) => ({ value: c, label: c }))} onChange={reset(setCount)} />
      </div>
      {list.length === 0 && <p className="gm-empty">No articles here yet.</p>}
      <ul className="gm-grid nw-grid">
        {list.map((a) => (
          <li key={a.slug} ref={track(a.slug)}>
            <article className="gm-card glass">
              <div className="gm-card-media">
                <img src={a.image.src} width={a.image.width} height={a.image.height} alt="" loading="lazy" decoding="async" />
              </div>
              <div className="gm-card-body">
                <ul className="gp-badges nw-chips">
                  <li>{KIND_LABELS[a.kind]}</li>
                  <li>{seasonLabel(a.season)}</li>
                </ul>
                <h3>
                  <a href={a.href}>{a.title}</a>
                </h3>
                <p className="gm-card-sum">{a.description}</p>
                <div className="gm-card-actions">
                  <span className="gm-card-view">
                    Read the article <Arrow />
                  </span>
                  <time className="nw-card-date" dateTime={new Date(a.time).toISOString().slice(0, 10)}>
                    {a.dateLabel}
                  </time>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <Pager page={at} pages={pages} onGo={(p) => { snapshot(); setPage(p); }} labels={{ nav: "News pages", page: "Page", prev: "Previous page", next: "Next page" }} />
    </div>
  );
}
