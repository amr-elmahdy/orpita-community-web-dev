import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { team, type TeamMember } from "@/data/team";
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

/** A verified core member's card, sourced from their approved profile. */
export interface CoreMemberCard {
  slug: string;
  name: string;
  role: string;
  photo?: string;
  linkedin?: string;
}

function CoreCard({ member }: { member: CoreMemberCard }) {
  return (
    <div className="ab-card">
      {member.photo ? (
        <img className="ab-portrait" src={member.photo} alt={`${member.name}, ${member.role}`} loading="lazy" referrerPolicy="no-referrer" />
      ) : (
        <span className="ab-portrait ab-portrait-fallback" aria-hidden="true">
          {member.name.trim().charAt(0).toUpperCase() || "?"}
        </span>
      )}
      <h3 className="ab-name">
        <a href={`/en/members/${member.slug}/`}>{member.name}</a>
      </h3>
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
export default function AboutPage({
  locale,
  m,
  coreMembers = [],
}: {
  locale: Locale;
  m: Messages;
  coreMembers?: CoreMemberCard[];
}) {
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
              {coreMembers.length > 0
                ? coreMembers.map((member) => (
                    <li key={member.slug}>
                      <CoreCard member={member} />
                    </li>
                  ))
                : team.map((member) => (
                    <li key={member.slug}>
                      <TeamCard member={member} />
                    </li>
                  ))}
            </ul>
            <div className="section-action ab-team-action">
              <a className="btn section-primary" href={`/${locale}/members/`}>
                See all Orpita members <Arrow />
              </a>
            </div>
          </div>
        </section>

        <Join locale={locale} m={m} />
      </main>
      <Footer m={m} />
    </>
  );
}
