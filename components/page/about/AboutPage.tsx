import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { initialsOf, team } from "@/data/team";
import Arrow from "../../shared/Arrow";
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
export default function AboutPage({ locale, m }: { locale: Locale; m: Messages }) {
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="about/" />
      <main id="main-content" className="cp gm ab" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {m.pages.home}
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
            <div className="ab-pair">
              <article className="ab-panel">
                <h2 className="section-title" id="ab-who-title">
                  Who we are
                </h2>
                <p>
                  Orpita Community is a game development community in Egypt. Developers, artists,
                  designers, writers, composers and organisers come together here to learn the
                  craft and make games side by side.
                </p>
                <p>
                  We started in May 2025 with one idea: you learn game development by making games
                  with other people. We work in seasons, and each season ends with something
                  finished to show for it.
                </p>
              </article>
              <article className="ab-panel">
                <h2 className="section-title">What we do</h2>
                <p>
                  <b>We train.</b> Every committee, from game design and development to art, audio,
                  media, HR and PR, runs its own learning sessions and grows its own people.
                </p>
                <p>
                  <b>We make.</b> We enter game jams like GMTK and Brackeys, run our own Mini Game
                  Jam, partner with clubs and communities on events, and publish the games we
                  finish together.
                </p>
                <p>
                  Season 3 adds the next step: original Orpita games, built outside a jam deadline.
                </p>
              </article>
            </div>
          </div>
        </section>

        <HowWeWork locale={locale} m={m} />

        <section className="ab-sec ab-team" id="team" aria-labelledby="ab-team-title">
          <div className="wrap">
            <div className="ab-team-head">
              <h2 className="section-title" id="ab-team-title">
                The team
              </h2>
              <p>
                The people who lead the committees and keep the seasons running. Every game page
                carries the full credits of the people who made it.
              </p>
              <span className="mono ab-team-note">Portraits are on the way</span>
            </div>
            <ul className="ab-grid">
              {team.map((member) => (
                <li key={member.slug}>
                  <article className="ab-card">
                    {member.photo ? (
                      <div className="ab-photo ab-photo-filled">
                        <img alt={member.name} src={member.photo} loading="lazy" />
                      </div>
                    ) : (
                      <div className="ab-photo" aria-hidden="true">
                        <span className="ab-ring" />
                        <span className="ab-initials">{initialsOf(member.name)}</span>
                      </div>
                    )}
                    <div className="ab-meta">
                      <h3>{member.name}</h3>
                      <p>{member.role}</p>
                      {member.rank && <span className="ab-rank">{member.rank}</span>}
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Join locale={locale} m={m} />
      </main>
      <Footer m={m} />
    </>
  );
}
