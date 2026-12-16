import SeasonBand from "./SeasonBand";
import JamCard from "../../shared/JamCard";
import type { SeasonView } from "./SeasonTabs";

/** The jams a season entered, one card each. */
export default function SeasonJams({ season }: { season: SeasonView }) {
  return (
    <SeasonBand season={season} name="jams" title="The jams" count={season.jams.length}>
      <ul className="sn-band-list">
        {season.jams.map((jam) => (
          <li key={jam.name}>
            <JamCard jam={jam} />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
