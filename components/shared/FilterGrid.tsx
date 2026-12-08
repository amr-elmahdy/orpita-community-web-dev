"use client";

import { useState, type ReactNode } from "react";
import Select, { GridIcon, SortIcon } from "./Select";
import Pager from "./Pager";
import { useFlip } from "./useFlip";

export type GridOption = { value: string; label: string };

/** One drop-down in the tool row: its options, the value the page starts on, and the rule that decides which rows pass it. */
export type GridFilter<T> = {
  key: string;
  /** The box's label, for screen readers ("Filter", "Type", "Season"). */
  label: string;
  icon: ReactNode;
  options: GridOption[];
  initial: string;
  /** Whether a row passes this filter at the chosen value. */
  match: (item: T, value: string) => boolean;
};

type Props<T> = {
  items: T[];
  /** Stable identity of a row, used for the list key and the move animation. */
  keyOf: (item: T) => string;
  /** The sort box: its options, the value the page starts on and one comparator per value. */
  sort: { label: string; options: GridOption[]; initial: string; by: Record<string, (a: T, b: T) => number> };
  filters?: GridFilter<T>[];
  /** The page-size box. */
  pageSize: { label: string; options: string[]; initial: string };
  /** Extra class on the list, e.g. "nw-grid". The base class `gm-grid` is always there. */
  gridClassName?: string;
  /** Shown when the filters leave nothing. */
  empty: string;
  pager: { nav: string; page: string; prev: string; next: string };
  /** The card itself; the grid owns the list item, its place and its move. */
  renderCard: (item: T) => ReactNode;
};

/**
 * The filtered list the Games and News pages share: a sort box, any number of filter boxes, a page
 * size and the cards. Cards glide to their new place when the list changes.
 */
export default function FilterGrid<T>({ items, keyOf, sort, filters = [], pageSize, gridClassName, empty, pager, renderCard }: Props<T>) {
  const [sortKey, setSortKey] = useState(sort.initial);
  const [values, setValues] = useState<Record<string, string>>(() => Object.fromEntries(filters.map((filter) => [filter.key, filter.initial])));
  const [count, setCount] = useState(pageSize.initial);
  const [page, setPage] = useState(0);

  const sorted = items.filter((item) => filters.every((filter) => filter.match(item, values[filter.key] ?? filter.initial))).sort(sort.by[sortKey]);
  const per = +count;
  const pages = Math.max(1, Math.ceil(sorted.length / per));
  const at = Math.min(page, pages - 1);
  const list = sorted.slice(at * per, at * per + per);
  const { snapshot, track } = useFlip(list);

  // Any change to what the list shows starts the move animation and goes back to the first page.
  const change = (apply: () => void) => {
    snapshot();
    apply();
    setPage(0);
  };

  // The pager moves the page itself, so it does not go through `change`, which sends the list back to page 0.
  const go = (p: number) => {
    snapshot();
    setPage(p);
  };

  return (
    <div className="gm-all">
      <div className="gm-tools">
        <Select label={sort.label} icon={<SortIcon />} value={sortKey} options={sort.options} onChange={(v) => change(() => setSortKey(v))} />
        {filters.map((filter) => (
          <Select
            key={filter.key}
            label={filter.label}
            icon={filter.icon}
            value={values[filter.key] ?? filter.initial}
            options={filter.options}
            onChange={(v) => change(() => setValues((all) => ({ ...all, [filter.key]: v })))}
          />
        ))}
        <Select label={pageSize.label} icon={<GridIcon />} value={count} options={pageSize.options.map((size) => ({ value: size, label: size }))} onChange={(v) => change(() => setCount(v))} />
      </div>
      {list.length === 0 && <p className="gm-empty">{empty}</p>}
      <ul className={gridClassName ? `gm-grid ${gridClassName}` : "gm-grid"}>
        {list.map((item) => (
          <li key={keyOf(item)} ref={track(keyOf(item))}>
            {renderCard(item)}
          </li>
        ))}
      </ul>
      {/* A pager with a single page is noise: it appears only when there is somewhere to go. */}
      {pages > 1 && <Pager page={at} pages={pages} onGo={go} labels={pager} />}
    </div>
  );
}
