"use client";

import Arrow from "../../shared/Arrow";
import FilterGrid, { type GridFilter } from "../../shared/FilterGrid";
import { FilterIcon } from "../../shared/Select";
import { ExternalIcon, ItchIcon, PlatformIcon } from "../icons/Icons";
import type { OverviewGame } from "@/content/games";
import { formatNumber } from "@/lib/format";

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
 * from the shared FilterGrid; this file is the game card.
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
      renderCard={(game) => (
        <article className="gm-card glass">
          <div className="gm-card-media">
            <img src={game.banner.src} width={game.banner.width} height={game.banner.height} alt="" loading="lazy" decoding="async" />
            <img className="gm-card-icon" src={game.icon} width={56} height={56} alt="" />
          </div>
          <div className="gm-card-body">
            <h3>
              <a href={game.gameHref}>{game.title}</a>
            </h3>
            <p className="gm-card-sum">{game.summary}</p>
            <div className="gm-slide-meta">
              <ul className="gp-badges">
                {game.badges.map((badge) => (
                  <li key={badge}>{badge}</li>
                ))}
              </ul>
              <span className="gp-platforms">
                {game.platforms.map((platform) => (
                  <PlatformIcon key={platform} platform={platform} label={labels.platforms[platform] ?? platform} />
                ))}
              </span>
            </div>
            <p className="gm-card-stats">
              <span>
                <b>{formatNumber(game.plays)}</b> {labels.plays}
              </span>
              {game.rating && (
                <span>
                  <b>{game.rating.value.toFixed(1)}</b> {labels.rating}
                </span>
              )}
              <span className="gm-card-jam">{game.jam}</span>
            </p>
            <div className="gm-card-actions">
              <span className="gm-card-view">
                {labels.view} <Arrow />
              </span>
              <a className="gm-card-play" href={game.playUrl} target="_blank" rel="noopener noreferrer">
                <ItchIcon /> {labels.play} <ExternalIcon />
              </a>
            </div>
          </div>
        </article>
      )}
    />
  );
}
