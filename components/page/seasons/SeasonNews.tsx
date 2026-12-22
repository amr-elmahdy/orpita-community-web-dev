"use client";

import SeasonBand from "./SeasonBand";
import FilterGrid from "../../shared/FilterGrid";
import NewsCard from "../../shared/NewsCard";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/** The season in the news: the same FilterGrid and card the /news/ index uses. */
const COPY: Record<
  Locale,
  { title: string; sort: string; newest: string; perPage: string; empty: string; pager: { nav: string; page: string; prev: string; next: string } }
> = {
  en: {
    title: "The season in the news",
    sort: "Sort",
    newest: "Newest first",
    perPage: "Per page",
    empty: "No articles in this season yet.",
    pager: { nav: "News pages", page: "Page", prev: "Previous page", next: "Next page" },
  },
  ar: {
    title: "السيزون في الأخبار",
    sort: "رتب",
    newest: "الأحدث الأول",
    perPage: "في الصفحة",
    empty: "مافيش مقالات في السيزون ده لسه.",
    pager: { nav: "صفحات الأخبار", page: "صفحة", prev: "الصفحة اللي فاتت", next: "الصفحة اللي جاية" },
  },
};

export default function SeasonNews({ locale, season }: { locale: Locale; season: SeasonView }) {
  const copy = COPY[locale];
  return (
    <SeasonBand season={season} name="news" title={copy.title} count={season.articles.length}>
      <FilterGrid
        key={season.number}
        items={season.articles}
        keyOf={(article) => article.slug}
        sort={{ label: copy.sort, options: [{ value: "new", label: copy.newest }], initial: "new", by: { new: (a, b) => b.time - a.time } }}
        pageSize={{ label: copy.perPage, options: ["4", "8", "12"], initial: "4" }}
        gridClassName="sn-band-grid"
        empty={copy.empty}
        pager={copy.pager}
        renderCard={(article) => <NewsCard article={article} locale={locale} />}
      />
    </SeasonBand>
  );
}
