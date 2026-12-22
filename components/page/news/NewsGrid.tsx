"use client";

import FilterGrid, { type GridFilter } from "../../shared/FilterGrid";
import { CalendarIcon, FilterIcon } from "../../shared/Select";
import NewsCard from "../../shared/NewsCard";
import type { NewsRow } from "@/content/news/rows";
import { TYPE_LABELS, typeLabel } from "@/content/news/rows";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { newest: "Newest first", oldest: "Oldest first", type: "Type", allTypes: "All types", season: "Season", allSeasons: "All seasons", season1: "Season 1", season2: "Season 2", noSeason: "No season", sort: "Sort", perPage: "Per page", empty: "No articles here yet.", pages: "News pages", page: "Page", prev: "Previous page", next: "Next page" },
  ar: { newest: "الأجدد الأول", oldest: "الأقدم الأول", type: "النوع", allTypes: "كل الأنواع", season: "السيزون", allSeasons: "كل السيزونات", season1: "سيزون 1", season2: "سيزون 2", noSeason: "من غير سيزون", sort: "رتب", perPage: "عدد في الصفحة", empty: "لسه مفيش مقالات هنا.", pages: "صفحات الأخبار", page: "صفحة", prev: "الصفحة اللي قبل", next: "الصفحة اللي بعد" },
};

type Sort = "new" | "old";
type Kind = "all" | NewsRow["type"];
type Season = "all" | "1" | "2" | "none";

const BY: Record<string, (a: NewsRow, b: NewsRow) => number> = {
  new: (a, b) => b.time - a.time,
  old: (a, b) => a.time - b.time,
};
const COUNTS = ["3", "6", "9", "12"];

/**
 * All news: sort, type and season filters, page size and pagination, and the article card.
 * The list, the tool row and the paging come from the shared FilterGrid.
 */
export default function NewsGrid({ items, locale = "en" }: { items: NewsRow[]; locale?: Locale }) {
  const t = copy[locale];
  const filters: GridFilter<NewsRow>[] = [
    {
      key: "type",
      label: t.type,
      icon: <FilterIcon />,
      options: [{ value: "all", label: t.allTypes }, ...(Object.keys(TYPE_LABELS) as NewsRow["type"][]).map((type) => ({ value: type, label: typeLabel(type, locale) }))],
      initial: "all",
      match: (article, type) => type === "all" || article.type === type,
    },
    {
      key: "season",
      label: t.season,
      icon: <CalendarIcon />,
      options: [
        { value: "all", label: t.allSeasons },
        { value: "1", label: t.season1 },
        { value: "2", label: t.season2 },
        { value: "none", label: t.noSeason },
      ],
      initial: "all",
      match: (article, season) => season === "all" || (season === "none" ? !article.season : article.season === +season),
    },
  ];
  return (
    <FilterGrid
      items={items}
      keyOf={(article) => article.slug}
      sort={{ label: t.sort, options: [{ value: "new", label: t.newest }, { value: "old", label: t.oldest }], initial: "new", by: BY }}
      filters={filters}
      pageSize={{ label: t.perPage, options: COUNTS, initial: "6" }}
      gridClassName="nw-grid"
      empty={t.empty}
      pager={{ nav: t.pages, page: t.page, prev: t.prev, next: t.next }}
      renderCard={(article) => <NewsCard article={article} locale={locale} />}
    />
  );
}
