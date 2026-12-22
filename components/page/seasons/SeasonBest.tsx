import SeasonBand from "./SeasonBand";
import TeamCard from "../../shared/TeamCard";
import type { SeasonView } from "./SeasonTabs";
import type { Locale } from "@/i18n/config";

/** The season's best members: the same team card as the board, poster as the portrait. */
const COPY: Record<Locale, { title: string; bestOf: (label: string) => string; alt: (name: string, track: string, label: string) => string }> = {
  en: {
    title: "Best members",
    bestOf: (label) => `Best member of ${label}`,
    alt: (name, track, label) => `${name}, ${track} - ${label} best member poster`,
  },
  ar: {
    title: "أفضل الأعضاء",
    bestOf: (label) => `أفضل عضو في ${label}`,
    alt: (name, track, label) => `${name}، ${track} - بوستر أفضل أعضاء ${label}`,
  },
};

export default function SeasonBest({ locale, season }: { locale: Locale; season: SeasonView }) {
  const copy = COPY[locale];
  return (
    <SeasonBand season={season} name="best" title={copy.title} count={season.best.length} className="sn-best">
      <ul className="ab-grid sn-board">
        {season.best.map((person) => (
          <li key={person.name}>
            <TeamCard
              member={{
                name: person.name,
                role: person.track ?? person.note ?? copy.bestOf(season.label),
                photo: person.poster,
                alt: copy.alt(person.name, person.track ?? (locale === "ar" ? "أفضل عضو" : "best member"), season.label),
              }}
              locale={locale}
            />
          </li>
        ))}
      </ul>
    </SeasonBand>
  );
}
