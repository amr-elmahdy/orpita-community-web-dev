import type { ReactNode } from "react";

/**
 * A block of news cards under its own heading: the shape the article page and the game page both
 * use to show more reading after the thing you came for.
 *
 * The cards are passed in already built, because each page decides what a card says: the article
 * page uses the row as it is, the game page overrides its title and summary from content/games.
 */
export default function NewsStrip({
  cards,
  title,
  titleId,
  className,
}: {
  cards: ReactNode;
  title: string;
  titleId: string;
  className: string;
}) {
  return (
    <section className={`gp-news journey-news ${className}`} aria-labelledby={titleId}>
      <div className="wrap">
        <h2 id={titleId}>{title}</h2>
        <div className="news">{cards}</div>
      </div>
    </section>
  );
}
