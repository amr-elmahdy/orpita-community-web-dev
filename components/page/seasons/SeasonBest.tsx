import OverviewSection from "../../shared/OverviewSection";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";

/** The season's best members: their own posters as sent, never stretched or recropped. */
export default function SeasonBest({ season }: { season: SeasonView }) {
  if (season.best.length === 0) return null;
  const id = `sn-best-${season.number}`;
  return (
    <OverviewSection className="sn-band sn-best" labelledBy={id}>
      <h2 id={id}>
        Best members <span className="sn-count">{season.best.length}</span>
      </h2>
      <ul className="sn-best-grid">
        {season.best.map((person) => (
          <li key={person.name}>
            {person.poster ? (
              <figure className="sn-best-card">
                <img src={person.poster} alt={`${person.name}, ${person.track ?? "best member"} - ${season.label} best member poster`} width={900} height={900} loading="lazy" />
                <figcaption>
                  <span className="sn-best-name">{person.name}</span>
                  {person.track && <span className="sn-best-track">{person.track}</span>}
                </figcaption>
              </figure>
            ) : (
              <TeamCard member={{ name: person.name, role: person.note ?? `Best member of ${season.label}` }} />
            )}
          </li>
        ))}
      </ul>
    </OverviewSection>
  );
}
