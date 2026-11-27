import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { team, type TeamMember } from "@/data/team";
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

/** One team card: portrait, name, role. Links to LinkedIn only when the profile is known. */
function TeamCard({ member }: { member: TeamMember }) {
  const body = (
    <>
      <img
        className="ab-portrait"
        src={member.photo}
        alt={member.alt}
        width={720}
        height={766}
        loading="lazy"
      />
      <h3 className="ab-name">{member.name}</h3>
      <p className="ab-role">{member.role}</p>
    </>
  );
  if (!member.linkedin) return <div className="ab-card">{body}</div>;
  return (
    <a
      className="ab-card"
      href={member.linkedin}
      target="_blank"
      rel="noopener"
      aria-label={`${member.name} on LinkedIn`}
    >
      {body}
    </a>
  );
}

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
            <div className="ab-split">
              <div className="ab-media">
                <div className="gstage ab-shot-logo">
                  <img src="/images/orpita.webp" alt="Orpita Community logo" />
                </div>
                <div className="gstage ab-shot-fill">
                  <img
                    src="/images/games/the-last-lantern/the-last-lantern-banner.webp"
                    alt="The Last Lantern, one of the games the community made"
                    loading="lazy"
                  />
                </div>
              </div>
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
            </div>
            <ul className="ab-grid">
              {team.map((member) => (
                <li key={member.slug}>
                  <TeamCard member={member} />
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
