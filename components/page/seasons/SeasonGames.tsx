"use client";

import SeasonBand from "./SeasonBand";
import FilterGrid from "../../shared/FilterGrid";
import GameCard, { type GameCardLabels } from "../../shared/GameCard";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

const COPY: Record<
  Locale,
  {
    title: string;
    labels: GameCardLabels;
    sort: string;
    newest: string;
    oldest: string;
    perPage: string;
    empty: string;
    pager: { nav: string; page: string; prev: string; next: string };
  }
> = {
  en: {
    title: "The games",
    labels: { plays: "plays", rating: "rating", view: "See this game", play: "Play" },
    sort: "Sort",
    newest: "Newest first",
    oldest: "Oldest first",
    perPage: "Per page",
    empty: "No games in this season yet.",
    pager: { nav: "Games pages", page: "Page", prev: "Previous page", next: "Next page" },
  },
  ar: {
    title: "الألعاب",
    labels: { plays: "مرة لعب", rating: "تقييم", view: "شوف اللعبة دي", play: "العب" },
    sort: "رتب",
    newest: "الأجدد الأول",
    oldest: "الأقدم الأول",
    perPage: "عدد في الصفحة",
    empty: "مفيش ألعاب في السيزون ده لسه.",
    pager: { nav: "صفحات الألعاب", page: "صفحة", prev: "الصفحة اللي قبل", next: "الصفحة اللي بعد" },
  },
};

/** The games a season made, in the page's own grid: the same FilterGrid the /games/ index uses. */
export default function SeasonGames({ locale, season }: { locale: Locale; season: SeasonView }) {
  const copy = COPY[locale];
  return (
    <SeasonBand season={season} name="games" title={copy.title} count={season.games.length}>
      <FilterGrid
        key={season.number}
        items={season.games}
        keyOf={(row) => row.game.slug}
        sort={{ label: copy.sort, options: [{ value: "new", label: copy.newest }, { value: "old", label: copy.oldest }], initial: "new", by: { new: (a, b) => b.game.time - a.game.time, old: (a, b) => a.game.time - b.game.time } }}
        pageSize={{ label: copy.perPage, options: ["4", "8", "12"], initial: "4" }}
        gridClassName="sn-band-grid"
        empty={copy.empty}
        pager={copy.pager}
        renderCard={(row) => <GameCard game={row.game} labels={copy.labels} summary={row.note} />}
      />
    </SeasonBand>
  );
}
