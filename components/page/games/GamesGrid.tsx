"use client";

import FilterGrid, { type GridFilter } from "../../shared/FilterGrid";
import { FilterIcon } from "../../shared/Select";
import GameCard from "../../shared/GameCard";
import type { OverviewGame } from "@/content/games";

type SortKey = "new" | "rating" | "plays" | "az";
type Kind = "all" | "jam" | "original";
type Labels = { platforms: Record<string, string>; sort: string; sortOptions: Record<SortKey, string>; filter: string; kinds: Record<Kind, string>; show: string; counts: string[]; plays: string; rating: string; view: string; play: string; empty: string; pages: string; page: string; prev: string; next: string };

const BY: Record<string, (a: OverviewGame, b: OverviewGame) => number> = {
  new: (a, b) => b.time - a.time,
  // Games without enough ratings come after the rated ones, newest first.
  rating: (a, b) => (b.rating?.value ?? -1) - (a.rating?.value ?? -1) || b.time - a.time,
  plays: (a, b) => b.plays - a.plays,
  az: (a, b) => a.title.localeCompare(b.title),
};

/**
 * All games, with a kind filter and four sort orders. The list, the tool row and the paging come
 * from the shared FilterGrid; the card is the shared GameCard.
 */
export default function GamesGrid({ items, labels }: { items: OverviewGame[]; labels: Labels }) {
  const filters: GridFilter<OverviewGame>[] = [
    {
      key: "kind",
      label: labels.filter,
      icon: <FilterIcon />,
      options: (Object.keys(labels.kinds) as Kind[]).map((kind) => ({ value: kind, label: labels.kinds[kind] })),
      initial: "all",
      match: (game, kind) => kind === "all" || game.kind === kind,
    },
  ];
  return (
    <FilterGrid
      items={items}
      keyOf={(game) => game.slug}
      sort={{ label: labels.sort, options: (Object.keys(labels.sortOptions) as SortKey[]).map((key) => ({ value: key, label: labels.sortOptions[key] })), initial: "new", by: BY }}
      filters={filters}
      pageSize={{ label: labels.show, options: labels.counts, initial: "6" }}
      empty={labels.empty}
      pager={{ nav: labels.pages, page: labels.page, prev: labels.prev, next: labels.next }}
      renderCard={(game) => <GameCard game={game} labels={labels} />}
    />
  );
}
