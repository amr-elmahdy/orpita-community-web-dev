import SeasonBand from "./SeasonBand";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";

/** The season's board: the About page's own team card, untouched. */
export default function SeasonBoard({ season }: { season: SeasonView }) {
  return (
    <SeasonBand season={season} name="board" title={season.number === 1 ? "The season's board" : "The team board"} count={season.board.length}>
      <ul className="ab-grid sn-board">
        {season.board.map((member) => (
          <li key={member.name}>
            <TeamCard member={member} />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
