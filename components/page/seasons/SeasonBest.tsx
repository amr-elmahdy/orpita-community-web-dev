import SeasonBand from "./SeasonBand";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";

/** The season's best members: the same team card as the board, poster as the portrait. */
export default function SeasonBest({ season }: { season: SeasonView }) {
  return (
    <SeasonBand season={season} name="best" title="Best members" count={season.best.length} className="sn-best">
      <ul className="ab-grid sn-board">
        {season.best.map((person) => (
          <li key={person.name}>
            <TeamCard
              member={{
                name: person.name,
                role: person.track ?? person.note ?? `Best member of ${season.label}`,
                photo: person.poster,
                alt: `${person.name}, ${person.track ?? "best member"} - ${season.label} best member poster`,
              }}
            />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
