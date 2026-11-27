import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { team, type TeamMember } from "@/data/team";
import { SITE } from "@/lib/site";
import AboutMedia from "./AboutMedia";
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

/** One team card: portrait, name, role, and a LinkedIn button when the profile is known. */
function TeamCard({ member }: { member: TeamMember }) {
  return (
    <div className="ab-card">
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
      {member.linkedin && (
        <a
          className="ab-li"
          href={member.linkedin}
          target="_blank"
          rel="noopener"
          aria-label={`${member.name} on LinkedIn`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
            <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05a4.2 4.2 0 0 1 3.75-2.06c4 0 4.75 2.63 4.75 6.05V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z" />
          </svg>
        </a>
      )}
    </div>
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
            <div className="section-action ab-team-action">
              <a className="btn section-primary" href={`${SITE.origin}/${locale}/about/`}>
                See all Orpita members <Arrow />
              </a>
            </div>
          </div>
        </section>

        <section className="ab-sec ab-when" id="when" aria-labelledby="ab-when-title">
          <div className="wrap">
            <div className="ab-team-head">
              <h2 className="section-title" id="ab-when-title">
                When can I join Orpita?
              </h2>
              <p>Three ways in, depending on what you are looking for right now.</p>
            </div>
            <ul className="ab-when-grid">
              <li className="ab-when-card">
                <h3>
                  At the start of the next season <span>(Season 3)</span>
                </h3>
                <p>
                  Applications open when a new season begins. Season 3 is the next one, and this
                  page will say when it opens.
                </p>
              </li>
              <li className="ab-when-card">
                <h3>Looking for a team to join you in a jam?</h3>
                <p>
                  Orpita enters game jams as a team. When a jam is coming, our people plan their
                  entries together, so you can find a team that is entering or planning one and
                  join them.
                </p>
              </li>
              <li className="ab-when-card">
                <h3>Join an event: Orpita Online Game Jam</h3>
                <p>An online game jam organized by Orpita. Anyone can enter and take part.</p>
              </li>
            </ul>
          </div>
        </section>

        <Join locale={locale} m={m} />
      </main>
      <Footer m={m} />
    </>
  );
}
