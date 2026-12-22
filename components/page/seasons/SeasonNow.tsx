import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/**
 * The season sheet: one band where the season says what it is. A played season leads with its
 * numeral, its tagline and summary, its poster in the third column and its numbers as ledger rows;
 * a season that has not started yet has no record, so its notes become numbered rows instead.
 */
const ROWS: Record<Locale, { members: string; games: string; jams: string; articles: string }> = {
  en: { members: "Members", games: "Games", jams: "Jams", articles: "Articles" },
  ar: { members: "أعضاء", games: "ألعاب", jams: "جامز", articles: "مقالات" },
};

export default function SeasonNow({ locale, season: s }: { locale: Locale; season: SeasonView }) {
  const labels = ROWS[locale];
  const played = s.games.length + s.jams.length + s.articles.length + s.board.length + s.best.length + s.partners.length > 0;

  const rows: { k: string; v: string }[] = played
    ? [
        s.members ? { k: labels.members, v: s.members } : null,
        { k: labels.games, v: String(s.games.length) },
        { k: labels.jams, v: String(s.jams.length) },
        { k: labels.articles, v: String(s.articles.length) },
      ].filter((r): r is { k: string; v: string } => r !== null)
    : s.notes.map((note) => {
        const at = note.indexOf(":");
        if (at > -1) return { k: note.slice(0, at).trim(), v: note.slice(at + 1).trim() };
        // A note with no colon ("Joining opens at the season start.") splits at the
        // first " at " so the phrase stays in the value column, as the sheet shows.
        const clause = note.indexOf(" at ");
        return clause > -1 ? { k: note.slice(0, clause).trim(), v: note.slice(clause + 1).trim() } : { k: note, v: "" };
      });

  return (
    <div className={played ? "sn-band sn-sheet" : "sn-band sn-sheet sn-sheet-open-season"}>
      <p className="sn-sheet-kicker">{s.range}</p>
      <div className={s.poster ? "sn-sheet-open has-media" : "sn-sheet-open"}>
        <div className="sn-sheet-copy">
          <h2>{s.tagline}</h2>
          <p className="sn-sheet-sum">{s.summary}</p>
          <ol className="sn-highlights">
            {rows.map((row) => (
              <li key={row.k}>
                <b>{row.v}</b>
                <span>{row.k}</span>
              </li>
            ))}
          </ol>
        </div>
        {s.poster && (
          <figure className="sn-sheet-media">
            <img src={s.poster.src} width={s.poster.width} height={s.poster.height} alt={s.poster.alt} loading="lazy" decoding="async" />
            <figcaption>{s.poster.caption}</figcaption>
          </figure>
        )}
      </div>
    </div>
  );
}
