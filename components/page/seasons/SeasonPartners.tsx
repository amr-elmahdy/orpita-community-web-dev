import SeasonBand from "./SeasonBand";
import PartnerCard from "../../shared/PartnerCard";
import type { SeasonView } from "./SeasonTabs";

/** Who the season worked with. */
export default function SeasonPartners({ season }: { season: SeasonView }) {
  return (
    <SeasonBand season={season} name="partners" title="The partners" count={season.partners.length}>
      <ul className="sn-band-list sn-partners">
        {season.partners.map((p) => (
          <li key={p.name}>
            <PartnerCard name={p.name} note={p.note} />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
