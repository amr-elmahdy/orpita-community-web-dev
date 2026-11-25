import type { Game } from "@/data/games";

const platformIcon = {
  Browser: "globe",
  Windows: "monitor",
  Android: "smartphone",
} as const;
const fmt = (n: number) => n.toLocaleString("en-US");

/** Selected-game dossier. Rendered on the server for the first game, swapped on the client. */
export default function GameDetails({ game }: { game: Game }) {
  return (
    <div className="game-dossier">
      <div
        className="dossier-scroll"
        tabIndex={0}
        role="region"
        aria-label={`${game.title} details`}
      >
        <span className="gd-eyebrow">{game.kind}</span>
        <h3>{game.title}</h3>
        <p className="gd-lead">{game.lead}</p>
        <div className="product-metrics">
          <div>
            <span>Play count</span>
            <strong dir="ltr">{fmt(game.playCount)}</strong>
          </div>
          {game.rating && (
            <div>
              <span>Rating</span>
              <strong
                className="rating-value"
                dir="ltr"
                title="Site-computed rating out of 5, weighted by rating submissions. Jam data included only where verified."
              >
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9Z" />
                </svg>
                {game.rating.value.toFixed(2)}{" "}
                <small>({fmt(game.rating.count)})</small>
              </strong>
            </div>
          )}
        </div>
        <dl className="product-facts">
          <div>
            <dt>Published</dt>
            <dd>{game.published}</dd>
          </div>
          <div>
            <dt>Play &amp; download</dt>
            <dd className="platforms">
              {game.platforms.map((p) => (
                <span key={p}>
                  <img
                    src={`/images/icons/${platformIcon[p]}.svg`}
                    alt={`${p} icon`}
                  />
                  {p}
                </span>
              ))}
            </dd>
          </div>
        </dl>
        <div className="jam-details">
          <span className="gd-eyebrow">Made for a game jam</span>
          <h4>{game.jam}</h4>
          {game.results.length ? (
            <>
              <div className="jam-results">
                {game.slug === "the-last-lantern" && (
                  <div>
                    <span>Overall</span>
                    <strong>Top 5%</strong>
                  </div>
                )}
                {game.results.map(([category, rank, total]) => (
                  <div key={category}>
                    <span>{category}</span>
                    <strong>Top {((rank / total) * 100).toFixed(1)}%</strong>
                  </div>
                ))}
              </div>
              <p className="jam-footnote">Category rank ÷ total jam entries.</p>
            </>
          ) : (
            <p className="jam-empty">{game.emptyJamNote}</p>
          )}
        </div>
      </div>
    </div>
  );
}
