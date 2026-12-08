"use client";

import OverviewSection from "../../shared/OverviewSection";
import FilterGrid from "../../shared/FilterGrid";
import GameCard, { type GameCardLabels } from "../../shared/GameCard";
import type { SeasonView } from "./SeasonTabs";

const LABELS: GameCardLabels = { plays: "plays", rating: "rating", view: "See this game", play: "Play" };

/** The games a season made, in the page's own grid: the same FilterGrid the /games/ index uses. */
export default function SeasonGames({ season }: { season: SeasonView }) {
  if (season.games.length === 0) return null;
  const id = `sn-games-${season.number}`;
  return (
    <OverviewSection className="sn-band" labelledBy={id}>
      <h2 id={id}>
        The games <span className="sn-count">{season.games.length}</span>
      </h2>
      <FilterGrid
        key={season.number}
        items={season.games}
        keyOf={(row) => row.game.slug}
        sort={{ label: "Sort", options: [{ value: "new", label: "Newest first" }], initial: "new", by: { new: (a, b) => b.game.time - a.game.time } }}
        pageSize={{ label: "Per page", options: ["4", "8", "12"], initial: "4" }}
        gridClassName="sn-band-grid"
        empty="No games in this season yet."
        pager={{ nav: "Games pages", page: "Page", prev: "Previous page", next: "Next page" }}
        renderCard={(row) => <GameCard game={row.game} labels={LABELS} summary={row.note} />}
      />
    </OverviewSection>
  );
}
