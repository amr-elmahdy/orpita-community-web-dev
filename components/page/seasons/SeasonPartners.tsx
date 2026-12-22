import SeasonBand from "./SeasonBand";
import PartnerCard from "../../shared/PartnerCard";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/** Who the season worked with. */
export default function SeasonPartners({ locale, season }: { locale: Locale; season: SeasonView }) {
  return (
    <SeasonBand season={season} name="partners" title={locale === "ar" ? "الشركاء" : "The partners"} count={season.partners.length}>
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
