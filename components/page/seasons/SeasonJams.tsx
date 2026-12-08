import OverviewSection from "../../shared/OverviewSection";
import JamCard from "../../shared/JamCard";
import type { SeasonView } from "./SeasonTabs";

/** The jams a season entered, one card each. */
export default function SeasonJams({ season }: { season: SeasonView }) {
  if (season.jams.length === 0) return null;
  const id = `sn-jams-${season.number}`;
  return (
    <OverviewSection className="sn-band" labelledBy={id}>
      <h2 id={id}>
        The jams <span className="sn-count">{season.jams.length}</span>
      </h2>
      <ul className="sn-band-list">
        {season.jams.map((jam) => (
          <li key={jam.name}>
            <JamCard jam={jam} />
          </li>
        ))}
      </ul>
    </OverviewSection>
  );
}
