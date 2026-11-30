import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { teamBoard } from "@/data/team";
import AboutMedia from "./AboutMedia";
import Arrow from "../../shared/Arrow";
import TeamCard from "../../shared/TeamCard";
import Footer from "../../shared/Footer";
import HowWeWork from "../../home/HowWeWork";
import Join from "../../home/Join";
import SubNav from "../SubNav";

const STATS = [
  { value: "52+", label: "Participants" },
  { value: "5+", label: "Games made" },
  { value: "5+", label: "Game jams" },
  { value: "35+", label: "Learning sessions" },
];

/** About page: who we are, what we do, the shared "How we work" section, and the team cards. */
export default function AboutPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} messages={messages} path="about/" />
      <main id="main-content" className="cp gm ab" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {messages.pages.home}
            </a>
            <span className="mono">Orpita Community</span>
            <h1>About Orpita Community</h1>
            <p className="ab-lead">
              A game development community in Egypt. We learn together, make games together, and
              help each other get better at both.
            </p>
            <ul className="ab-stats" aria-label="Community in numbers">
              {STATS.map((stat) => (
                <li key={stat.label}>
                  <b dir="ltr">{stat.value}</b>
                  <span>{stat.label}</span>
                </li>
              ))}
            </ul>
          </div>
        </header>

        <section className="ab-sec ab-who" aria-labelledby="ab-who-title">
          <div className="wrap">
            <div className="ab-split">
              <div className="ab-copy">
                <h2 className="section-title" id="ab-who-title">
                  Who we are
                </h2>
                <p>
                  Orpita Community is a game development community in Egypt, run by a volunteer
                  team. Committees for game design, development, art, audio, media, HR and PR each
                  have their own leads, and everyone here learns by making.
                </p>
                <p>
                  Together the team runs the seasons: training sessions, our own jams, entries in
                  GMTK and Brackeys, partnerships and events, and the games we publish. The people
                  below are the ones leading that work.
                </p>
              </div>
              <AboutMedia />
            </div>
          </div>
        </section>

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
      </main>
      <Footer messages={messages} />
    </>
  );
}
