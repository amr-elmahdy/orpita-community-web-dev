import Arrow from "../../shared/Arrow";
import type { SeasonView } from "./SeasonTabs";

/** The two links a season with no record yet offers, both already on the Join page. */
export type SeasonNowLinks = { join: { href: string; label: string }; how: { href: string; label: string } };

/**
 * The open season's anchor card: what the season says about itself on the left (its state, the
 * tagline as the page's second heading, the summary and its four numbers) and its poster on the
 * right. A season that has not started yet has no record to summarise, so it shows when it starts,
 * what it holds and the two ways to join it.
 */
export default function SeasonNow({ season: s, links }: { season: SeasonView; links: SeasonNowLinks }) {
  const record = s.games.length + s.jams.length + s.partners.length + s.articles.length + s.board.length + s.best.length;
  const numbers = [
    s.members ? { value: s.members, label: "members" } : null,
    { value: String(s.games.length), label: "games" },
    { value: String(s.jams.length), label: "jams" },
    { value: String(s.articles.length), label: "articles" },
  ].filter((n): n is { value: string; label: string } => n !== null);

  return (
    <div className="sn-now">
      <div className="sn-now-copy">
        <div className="sn-chapter-top">
          <span className={s.badge === "Next" ? "sn-badge next" : "sn-badge"}>{s.badge}</span>
        </div>
        {record > 0 && <p className="sn-now-range">{s.range}</p>}
        <h2>{s.tagline}</h2>
        <p>{s.summary}</p>
        {record === 0 ? (
          <div className="sn-now-empty">
            {s.notes.length > 0 && (
              <ul className="sn-chips">
                {s.notes.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ul>
            )}
            <div className="sn-now-actions">
              <a className="btn sm" href={links.join.href}>
                {links.join.label} <Arrow />
              </a>
              <a className="btn sm s" href={links.how.href}>
                {links.how.label} <Arrow />
              </a>
            </div>
          </div>
        ) : (
          <ul className="sn-stats" aria-label={`${s.label} in numbers`}>
            {numbers.map((n) => (
              <li key={n.label}>
                <b dir="ltr">{n.value}</b>
                <span>{n.label}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      {!s.poster && record === 0 && <p className="sn-now-when">{s.range}</p>}
      {s.poster && (
        <figure className="sn-poster sn-now-media">
          <img src={s.poster.src} width={s.poster.width} height={s.poster.height} alt={s.poster.alt} loading="lazy" decoding="async" />
          <figcaption>{s.poster.caption}</figcaption>
        </figure>
      )}
    </div>
  );
}
