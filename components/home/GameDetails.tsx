import type { Game } from "@/data/games";
import { fill, type Messages } from "@/i18n";
import { formatNumber } from "@/lib/format";

const platformIcon = {
  Browser: "globe",
  Windows: "monitor",
  Android: "smartphone",
  iOS: "smartphone",
} as const;


/** Selected-game dossier. Rendered on the server for the first game, swapped on the client. */
export default function GameDetails({ game, t }: { game: Game; t: Messages["games"] }) {
  return (
    <div className="game-dossier">
      <div
        className="dossier-scroll"
        tabIndex={0}
        role="region"
        aria-label={fill(t.detailsLabel, { title: game.title })}
      >
        <span className="gd-eyebrow">{game.kind}</span>
        <h3>{game.title}</h3>
        <p className="gd-lead">{game.lead}</p>
        <div className="product-metrics">
          <div>
            <span>{t.playCount}</span>
            <strong dir="ltr">{formatNumber(game.playCount)}</strong>
          </div>
          {game.rating && (
            <div>
              <span>{t.rating}</span>
              <strong
                className="rating-value"
                dir="ltr"
                title={t.ratingNote}
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />
                </svg>
                {game.rating.value.toFixed(2)}{" "}
                <small>({formatNumber(game.rating.count)})</small>
              </strong>
            </div>
          )}
        </div>
        <dl className="product-facts">
          <div>
            <dt>{t.published}</dt>
            <dd>{game.published}</dd>
          </div>
          <div>
            <dt>{t.playDownload}</dt>
            <dd className="platforms">
              {game.platforms.map((p) => (
                <span key={p}>
                  <img
                    src={`/images/icons/${platformIcon[p]}.svg`}
                    alt={fill(t.platformIcon, { platform: game.platformLabels[p] })}
                  />
                  {game.platformLabels[p]}
                </span>
              ))}
            </dd>
          </div>
        </dl>
        <div className="jam-details">
          <span className="gd-eyebrow">{t.madeForJam}</span>
          <h4>{game.jam}</h4>
          {game.results.length ? (
            <>
              <div className="jam-results">
                {game.slug === "the-last-lantern" && (
                  <div>
                    <span>{t.overall}</span>
                    <strong>{fill(t.top, { value: 5 })}</strong>
                  </div>
                )}
                {game.results.map(([category, rank, total]) => (
                  <div key={category}>
                    <span>{game.categoryLabels[category] ?? category}</span>
                    <strong>{fill(t.top, { value: ((rank / total) * 100).toFixed(1) })}</strong>
                  </div>
                ))}
              </div>
              <p className="jam-footnote">{t.footnote}</p>
            </>
          ) : (
            <p className="jam-empty">{game.emptyJamNote}</p>
          )}
        </div>
      </div>
    </div>
  );
}
