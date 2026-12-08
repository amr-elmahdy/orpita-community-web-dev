import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { teamBoard } from "@/content/team";
import WhoWeAre from "./WhoWeAre";
import TeamCard from "../../shared/TeamCard";
import HowWeWork from "../../shared/HowWeWork";
import Join from "../../shared/Join";
import HeroMotion from "../../home/HeroMotion";

/** About page: who we are, what we do, the shared "How we work" section, and the team cards. */
export default function AboutPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const stats = messages.hero.stats;

  return (
    <>
      <PageShell locale={locale} messages={messages} path="about/" mainClassName="cp gm ab">
        <PageHero locale={locale} homeLabel={messages.pages.home} title="About Orpita Community">
            <p className="ab-lead">
              A game development community in Egypt. We learn together, make games together, and
              help each other get better at both.
            </p>
            <ul className="ab-stats" aria-label={messages.hero.statsLabel}>
              {stats.map((stat) => (
                <li key={stat.label}>
                  <b dir="ltr">{`${stat.value}${stat.suffix}`}</b>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </PageHero>

        <WhoWeAre pauseLabel={messages.games.pause} resumeLabel={messages.games.resume} />

        <HowWeWork locale={locale} messages={messages} cycle={false} />

        <section className="ab-sec ab-team" id="team" aria-labelledby="ab-team-title">
          <div className="wrap">
            <div className="ab-team-head">
              <h2 className="section-title" id="ab-team-title">
                The team board
              </h2>
              <p>
                The people who lead the committees and keep the seasons running. Every game page
                carries the full credits of the people who made it.
              </p>
            </div>
            <ul className="ab-grid">
              {teamBoard.map((member) => (
                <li key={member.name}>
                  <TeamCard member={member} />
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Join locale={locale} messages={messages} />
        {/* The same control the home page uses, so the card mascot can be stopped here too. */}
        <div className="about-motion">
          <HeroMotion
            pause={messages.hero.pause}
            resume={messages.hero.resume}
            words={{
              entrance: messages.hero.entranceWords,
              steady: messages.hero.steadyWords,
              home: messages.hero.home,
            }}
          />
        </div>
      </PageShell>
    </>
  );
}
