import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { teamBoardFor } from "@/content/team";
import WhoWeAre from "./WhoWeAre";
import TeamCard from "../../shared/TeamCard";
import HowWeWork from "../../shared/HowWeWork";
import Join from "../../shared/Join";

const COPY = {
  en: {
    title: "About Orpita Community",
    lead: "A game development community in Egypt. We learn together, make games together, and help each other get better at both.",
    teamTitle: "The team board",
    teamText:
      "The people who lead the committees and keep the seasons running. Every game page carries the full credits of the people who made it.",
  },
  ar: {
    title: "عن Orpita Community",
    lead: "مجتمع تطوير ألعاب في مصر. بنتعلم سوا، وبنعمل ألعاب سوا، وبنساعد بعض نبقى أحسن في الاتنين.",
    teamTitle: "اللي بيقودوا الفريق",
    teamText:
      "الناس اللي بيقودوا اللجان وبيخلوا السيزونات ماشية. وكل صفحة لعبة فيها الكريديتس الكاملة للناس اللي عملوها.",
  },
};

/** About page: who we are, what we do, the shared "How we work" section, and the team cards. */
export default function AboutPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const stats = messages.hero.stats;
  const t = COPY[locale];

  return (
    <>
      <PageShell locale={locale} messages={messages} path="about/" mainClassName="cp gm ab">
        <PageHero locale={locale} title={t.title}>
            <p className="ab-lead">{t.lead}</p>
            <ul className="ab-stats" aria-label={messages.hero.statsLabel}>
              {stats.map((stat) => (
                <li key={stat.label}>
                  <b dir="ltr">{`${stat.value}${stat.suffix}`}</b>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </PageHero>

        <WhoWeAre locale={locale} pauseLabel={messages.games.pause} resumeLabel={messages.games.resume} />

        <HowWeWork locale={locale} messages={messages} cycle={false} />

        <section className="ab-sec ab-team" id="team" aria-labelledby="ab-team-title">
          <div className="wrap">
            <div className="ab-team-head">
              <h2 className="section-title" id="ab-team-title">
                {t.teamTitle}
              </h2>
              <p>{t.teamText}</p>
            </div>
            <ul className="ab-grid">
              {teamBoardFor(locale).map((member) => (
                <li key={member.name}>
                  <TeamCard member={member} locale={locale} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Join locale={locale} messages={messages} />
      </PageShell>
    </>
  );
}
