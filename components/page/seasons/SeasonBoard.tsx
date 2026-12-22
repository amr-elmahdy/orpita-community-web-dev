import SeasonBand from "./SeasonBand";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/** The season's board: the About page's own team card, untouched. */
const COPY: Record<Locale, { season: string; team: string }> = {
  en: { season: "The season's board", team: "The team board" },
  ar: { season: "بورد السيزون", team: "بورد الفريق" },
};

export default function SeasonBoard({ locale, season }: { locale: Locale; season: SeasonView }) {
  const copy = COPY[locale];
  return (
    <SeasonBand season={season} name="board" title={season.number === 1 ? copy.season : copy.team} count={season.board.length}>
      <ul className="ab-grid sn-board">
        {season.board.map((member) => (
          <li key={member.name}>
            <TeamCard member={member} locale={locale} />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
