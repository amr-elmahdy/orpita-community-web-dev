import OverviewSection from "../../shared/OverviewSection";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";

/** The season's board: the About page's own team card, untouched. */
export default function SeasonBoard({ season }: { season: SeasonView }) {
  if (season.board.length === 0) return null;
  const id = `sn-board-${season.number}`;
  return (
    <OverviewSection className="sn-band" labelledBy={id}>
      <h2 id={id}>
        {season.number === 1 ? "The season's board" : "The team board"} <span className="sn-count">{season.board.length}</span>
      </h2>
      <ul className="ab-grid sn-board">
        {season.board.map((member) => (
          <li key={member.name}>
            <TeamCard member={member} />
          </li>
        ))}
      </ul>
    </OverviewSection>
  );
}
