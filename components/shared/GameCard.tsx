import Arrow from "./Arrow";
import Button from "./Button";
import { ExternalIcon, ItchIcon } from "../page/icons/Icons";
import type { OverviewGame } from "@/content/games";
import { formatNumber } from "@/lib/format";

export type GameCardLabels = { plays: string; rating: string; view: string; play: string };

/**
 * The game card: the one the /games/ index renders, shared with the Seasons page. Markup moved here
 * unchanged from GamesGrid's renderCard. A page that has its own line about the game passes it in
 * `summary`; everything else about the card stays the game's.
 */
export default function GameCard({ game, labels, summary }: { game: OverviewGame; labels: GameCardLabels; summary?: string }) {
  return (
    <article className="gm-card glass">
      <div className="gm-card-media">
        <img src={game.banner.src} width={game.banner.width} height={game.banner.height} alt="" loading="lazy" decoding="async" />
        <div className="gm-card-lockup">
          <img className="gm-card-icon" src={game.icon} width={56} height={56} alt="" />
          <div className="gm-card-name">
            <h3>
              <a href={game.gameHref}>{game.title}</a>
            </h3>
            <p className="gm-card-type">{game.badges.join(" · ")}</p>
          </div>
        </div>
      </div>
      <div className="gm-card-body">
        <p className="gm-card-meta">
          {[
            `${formatNumber(game.plays)} ${labels.plays}`,
            game.rating ? `${game.rating.value.toFixed(1)} ${labels.rating}` : null,
          ]
            .filter(Boolean)
            .join(" \u00b7 ")}
        </p>
        <p className="gm-card-sum">{summary ?? game.summary}</p>
        <div className="gm-card-actions">
          <Button variant="secondarySmall" href={game.gameHref}>
            {labels.view} <Arrow />
          </Button>
          <Button variant="tertiarySmall" href={game.playUrl} external>
            <ItchIcon /> {labels.play} <ExternalIcon />
          </Button>
        </div>
      </div>
    </article>
  );
}
