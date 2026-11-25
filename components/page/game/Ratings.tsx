import type { JamResult } from "@/content/types";
import type { GameFacts } from "@/data/games";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { recordsOf, topPercent } from "@/lib/game-stats";
import Star from "./Star";
import Wreath from "./Wreath";

type Cats = Messages["games"]["categories"];
const label = (m: Messages, key: string) => m.games.categories[key as keyof Cats] ?? key;

/**
 * Ratings: overall rating as a big star on one half, the jam categories (score, star, top %) on the other.
 * Below, record badges for categories in the top 20%, with the jam named and linked.
 * Shows nothing when the game has no rating and no jam results.
 */
export default function Ratings({ facts, jam, m }: { facts: GameFacts; jam?: JamResult; m: Messages }) {
  const rating = facts.rating;
  if (!rating && !jam) return null;
  const records = jam ? recordsOf(jam.categories, jam.entries) : [];
  return (
    <section className="gp-ratings wrap" aria-labelledby="gp-ratings-title">
      <h2 id="gp-ratings-title" className="cp-h2">
        {m.pages.ratingsTitle}
      </h2>
      <div className="gp-ratings-grid glass">
        {jam && (
          <ul className="gp-cats" aria-label={jam.name}>
            {jam.categories.map((c) => (
              <li key={c.key}>
                <span className="gp-cat-name">{label(m, c.key)}</span>
                <b dir="ltr">{c.score.toFixed(1)}</b>
                <Star value={5} size={16} />
                <small>({fill(m.pages.topPct, { value: topPercent(c.rank, jam.entries) })})</small>
              </li>
            ))}
          </ul>
        )}
        {rating && (
          <div className="gp-overall" role="group" aria-label={m.pages.overallRating}>
            <div className="gp-big-star">
              <Star value={rating.value} size={132} />
              <b dir="ltr">{rating.value.toFixed(1)}</b>
            </div>
            <span dir="ltr">
              {fill(m.pages.ratingOf, { value: rating.value.toFixed(1) })}
              <small> · {fill(m.pages.ratingsFrom, { count: rating.count })}</small>
            </span>
          </div>
        )}
      </div>
      {jam && records.length > 0 && (
        <div className="gp-records">
          <h3 className="gp-records-title">{m.pages.recordsTitle}</h3>
          <ul>
            {records.map((r) => (
              <li key={r.key}>
                <Wreath>
                  <b>{fill(m.pages.recordTop, { value: r.top })}</b>
                </Wreath>
                <span className="gp-record-name">{label(m, r.key)}</span>
                <span className="gp-record-rank" dir="ltr">
                  #{r.rank.toLocaleString("en-US")}
                </span>
              </li>
            ))}
          </ul>
          <p>
            {m.pages.recordSource}{" "}
            <a href={jam.url} target="_blank" rel="noopener noreferrer">
              {jam.name}
            </a>
          </p>
        </div>
      )}
    </section>
  );
}
