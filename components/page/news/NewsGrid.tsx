"use client";

import FilterGrid, { type GridFilter } from "../../shared/FilterGrid";
import { CalendarIcon, FilterIcon } from "../../shared/Select";
import NewsCard from "../../shared/NewsCard";
import type { NewsRow } from "@/content/news/rows";
import { KIND_LABELS } from "@/content/news/rows";

type Sort = "new" | "old";
type Kind = "all" | NewsRow["kind"];
type Season = "all" | "1" | "2" | "none";

const SORT_OPTIONS = [
  { value: "new", label: "Newest first" },
  { value: "old", label: "Oldest first" },
];
const BY: Record<string, (a: NewsRow, b: NewsRow) => number> = {
  new: (a, b) => b.time - a.time,
  old: (a, b) => a.time - b.time,
};
const COUNTS = ["3", "6", "9", "12"];

/**
 * All news: sort, type and season filters, page size and pagination, and the article card.
 * The list, the tool row and the paging come from the shared FilterGrid.
 */
export default function NewsGrid({ items }: { items: NewsRow[] }) {
  const filters: GridFilter<NewsRow>[] = [
    {
      key: "kind",
      label: "Type",
      icon: <FilterIcon />,
      options: [{ value: "all", label: "All types" }, ...(Object.keys(KIND_LABELS) as NewsRow["kind"][]).map((kind) => ({ value: kind, label: KIND_LABELS[kind] }))],
      initial: "all",
      match: (article, kind) => kind === "all" || article.kind === kind,
    },
    {
      key: "season",
      label: "Season",
      icon: <CalendarIcon />,
      options: [
        { value: "all", label: "All seasons" },
        { value: "1", label: "Season 1" },
        { value: "2", label: "Season 2" },
        { value: "none", label: "No season" },
      ],
      initial: "all",
      match: (article, season) => season === "all" || (season === "none" ? !article.season : article.season === +season),
    },
  ];
  return (
    <FilterGrid
      items={items}
      keyOf={(article) => article.slug}
      sort={{ label: "Sort", options: SORT_OPTIONS, initial: "new", by: BY }}
      filters={filters}
      pageSize={{ label: "Per page", options: COUNTS, initial: "6" }}
      gridClassName="nw-grid"
      empty="No articles here yet."
      pager={{ nav: "News pages", page: "Page", prev: "Previous page", next: "Next page" }}
      renderCard={(article) => <NewsCard article={article} />}
    />
  );
}
