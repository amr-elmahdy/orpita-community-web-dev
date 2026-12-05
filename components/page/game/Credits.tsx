import type { GameCredits } from "@/content/types";

/**
 * Team credits: CEO on top, then one column per role. Columns sit side by side (never stacked):
 * they scroll sideways on phones and tablets and fill the width on large screens.
 */
export default function Credits({ credits }: { credits: GameCredits }) {
  return (
    <section className="gp-credits" aria-labelledby="gp-credits-title">
      <div className="wrap">
        <h2 id="gp-credits-title">Credits</h2>
        {credits.ceo && (
          <div className="gp-credits-ceo">
            <small>{credits.ceo.title}</small>
            <b>{credits.ceo.name}</b>
            {credits.ceo.note && <span>{credits.ceo.note}</span>}
          </div>
        )}
        <ul className="gp-credits-cols" tabIndex={0} aria-label="Team by role">
          {credits.groups.map((g) => (
            <li key={g.role}>
              <h3>{g.role}</h3>
              <ul>
                {g.people.map((p) => (
                  <li key={p.name}>
                    <span>{p.name}</span>
                    {p.rank && <em className="gp-rank">{p.rank}</em>}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
