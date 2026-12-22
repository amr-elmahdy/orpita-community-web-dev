/** What the team made: the site's own game cards, then the jam records as their own block under them.
    Nothing here redraws a card: GameCard is the one the /games/ index and Seasons use, with no
    summary override, so the card's description is the game's own text from overviewGames(). The
    records strip is the shared Records component, the same one the game pages draw. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import GameCard from "../../shared/GameCard";
import Records from "../../shared/Records";
import type { RecordCardItem } from "../../shared/RecordCard";
import { overviewGames } from "@/content/games";
import { showcaseGames } from "@/content/join";
import { formatNumber } from "@/lib/format";

export default function Showcase({ locale, messages }: { locale: Locale; messages: Messages }) {
  const c = messages.copy;
  const all = overviewGames(locale, messages);
  const items = showcaseGames.map((slug) => {
    const game = all.find((g) => g.slug === slug);
    if (!game) throw new Error(`No game "${slug}" for the Join showcase`);
    return game;
  });
  const records: RecordCardItem[] = items.flatMap((game) =>
    game.record && game.placing
      ? [
          {
            key: game.slug,
            topWord: c.joinShowTop,
            top: game.record.top,
            rank: game.record.rank,
            name: game.title,
            detail: `${game.jam} \u00b7 ${formatNumber(game.placing.entries)} ${locale === "ar" ? "مشاركة" : "entries"}`,
          },
        ]
      : [],
  );

  return (
    <section className="jn-sec jn-show" id="showcase" aria-labelledby="jn-show-title">
      <div className="wrap">
        <h2 className="section-title" id="jn-show-title">
          {c.joinShowTitle}
        </h2>
        <p className="jn-sec-lead">{c.joinShowLead}</p>
        <ul className="gm-grid sh-grid">
          {items.map((game) => (
            <li key={game.slug}>
              <GameCard
                game={game}
                labels={{ plays: c.joinShowPlays, rating: c.joinShowRating, view: c.joinShowView, play: c.joinShowPlay }}
              />
            </li>
          ))}
        </ul>
        <p className="sh-note">{c.joinShowNote}</p>
        <Records title={messages.pages.recordsTitle} items={records} />
      </div>
    </section>
  );
}
