"use client";

import OverviewSection from "../../shared/OverviewSection";
import FilterGrid from "../../shared/FilterGrid";
import NewsCard from "../../shared/NewsCard";
import type { SeasonView } from "./SeasonTabs";

/** The season in the news: the same FilterGrid and card the /news/ index uses. */
export default function SeasonNews({ season }: { season: SeasonView }) {
  if (season.articles.length === 0) return null;
  const id = `sn-news-${season.number}`;
  return (
    <OverviewSection className="sn-band" labelledBy={id}>
      <h2 id={id}>
        The season in the news <span className="sn-count">{season.articles.length}</span>
      </h2>
      <FilterGrid
        key={season.number}
        items={season.articles}
        keyOf={(article) => article.slug}
        sort={{ label: "Sort", options: [{ value: "new", label: "Newest first" }], initial: "new", by: { new: (a, b) => b.time - a.time } }}
        pageSize={{ label: "Per page", options: ["4", "8", "12"], initial: "4" }}
        gridClassName="sn-band-grid"
        empty="No articles in this season yet."
        pager={{ nav: "News pages", page: "Page", prev: "Previous page", next: "Next page" }}
        renderCard={(article) => <NewsCard article={article} />}
      />
    </OverviewSection>
  );
}
