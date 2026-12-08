import OverviewSection from "../../shared/OverviewSection";
import PartnerCard from "../../shared/PartnerCard";
import type { SeasonView } from "./SeasonTabs";

/** Who the season worked with. */
export default function SeasonPartners({ season }: { season: SeasonView }) {
  if (season.partners.length === 0) return null;
  const id = `sn-partners-${season.number}`;
  return (
    <OverviewSection className="sn-band" labelledBy={id}>
      <h2 id={id}>
        The partners <span className="sn-count">{season.partners.length}</span>
      </h2>
      <ul className="sn-band-list sn-partners">
        {season.partners.map((p) => (
          <li key={p.name}>
            <PartnerCard name={p.name} note={p.note} />
          </li>
        ))}
      </ul>
    </OverviewSection>
  );
}
