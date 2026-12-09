import type { SeasonView } from "./SeasonTabs";

/**
 * The season sheet: one band where the season says what it is. A played season leads with its
 * numeral, its tagline and summary, its poster in the third column and its numbers as ledger rows;
 * a season that has not started yet has no record, so its notes become numbered rows instead.
 */
export default function SeasonNow({ season: s }: { season: SeasonView }) {
  const played = s.games.length + s.jams.length + s.articles.length + s.board.length + s.best.length + s.partners.length > 0;
  const numeral = String(s.number).padStart(2, "0");

  const rows: { k: string; v: string }[] = played
    ? [
        s.members ? { k: "Members", v: s.members } : null,
        { k: "Games", v: String(s.games.length) },
        { k: "Jams", v: String(s.jams.length) },
        { k: "Articles", v: String(s.articles.length) },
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
        <div className="sn-sheet-num" aria-hidden="true">
          {numeral}
        </div>
        <div className="sn-sheet-copy">
          <h2>{s.tagline}</h2>
          <p className="sn-sheet-sum">{s.summary}</p>
        </div>
        {s.poster && (
          <figure className="sn-sheet-media">
            <img src={s.poster.src} width={s.poster.width} height={s.poster.height} alt={s.poster.alt} loading="lazy" decoding="async" />
            <figcaption>{s.poster.caption}</figcaption>
          </figure>
        )}
      </div>
      <ol className={played ? "sn-sheet-rows sn-sheet-ledger" : "sn-sheet-rows"}>
        {rows.map((row, i) => (
          <li key={row.k}>
            <span className="i">{String(i + 1).padStart(2, "0")}</span>
            <span className="k">{row.k}</span>
            <span className="v">{row.v}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
