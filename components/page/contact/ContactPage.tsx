/**
 * Contact page (/en/contact, /ar/contact). English copy on both routes until the Arabic text exists.
 *
 * Four routing cards, one per audience Amr listed (29 Nov): the curious, people who want to join,
 * partnerships, and sponsors/business. There is no contact form on purpose: each card sends people
 * to the right door instead of one shared inbox form, and every email goes to the official address.
 * "Talk to a team member" opens Amr's LinkedIn until Orpita has a PR head (Amr, 30 Nov).
 */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import ExtArrow from "../../shared/ExtArrow";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import { itchPath } from "../Icons";
import { SITE } from "@/lib/site";

const TEAM_MEMBER_LINKEDIN = "https://www.linkedin.com/in/amrelmahdy001";
const EMAIL = SITE.email;

/** Brand marks from Simple Icons (CC0). itch.io shares the path used on the game pages. */
const ICON_PATHS = {
  linkedin:
    "M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z",
  facebook:
    "M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878V14.89h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v7.03C18.343 21.128 22 16.991 22 12z",
  instagram:
    "M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z",
  github:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
};

const SOCIALS: { name: string; url: string; icon: string }[] = [
  { name: "LinkedIn", url: "https://www.linkedin.com/company/orpita-community/", icon: ICON_PATHS.linkedin },
  { name: "Facebook", url: "https://www.facebook.com/OrpitaCommunity", icon: ICON_PATHS.facebook },
  { name: "Instagram", url: "https://www.instagram.com/orpita_community/", icon: ICON_PATHS.instagram },
  { name: "GitHub", url: "https://github.com/Orpita-Community", icon: ICON_PATHS.github },
  { name: "itch.io", url: "https://orpita-community.itch.io/", icon: itchPath },
  { name: "YouTube", url: "https://www.youtube.com/@orpita-community", icon: ICON_PATHS.youtube },
];

interface CardAction {
  label: string;
  href: string;
  /** Internal links get the section arrow; external links get the leave-site arrow. */
  internal?: boolean;
}

const CARDS: { kicker: string; title: string; text: string; actions: CardAction[] }[] = [
  {
    kicker: "Just curious?",
    title: "Get to know the team",
    text: "Start with the About page: who we are, how we work and the team board. Still curious after that? Talk to a team member.",
    actions: [
      { label: "About Orpita", href: "about/", internal: true },
      { label: "Talk to a team member", href: TEAM_MEMBER_LINKEDIN },
    ],
  },
  {
    kicker: "Want to join?",
    title: "Join the Orpita team",
    text: "Everything about the season, the committees and how joining works is on the Join page. Questions? Message us on Instagram, Facebook or LinkedIn.",
    actions: [{ label: "Join page", href: "join/", internal: true }],
  },
  {
    kicker: "Partnerships",
    title: "Partner with Orpita",
    text: "Volunteer work, civil initiatives and student activities: talk to a team member and we will make it easy. Prefer email? Write to us any time.",
    actions: [
      { label: "Talk to a team member", href: TEAM_MEMBER_LINKEDIN },
      { label: EMAIL, href: `mailto:${EMAIL}` },
    ],
  },
  {
    kicker: "Sponsors & business",
    title: "Sponsor Orpita or offer a service",
    text: "For sponsorships, companies, products and services, email us directly and someone from the team management will reply.",
    actions: [{ label: EMAIL, href: `mailto:${EMAIL}` }],
  },
];

/** Contact page: four routing cards (one per audience), the social strip and the email band. */
export default function ContactPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} messages={messages} path="contact/" />
      <main id="main-content" className="cp jn ct" lang="en" dir="ltr">
        <header className="jn-hero">
          <span className="jn-hero-glow" aria-hidden="true" />
          <div className="jn-hero-body wrap">
            <p className="ct-kicker">Contact</p>
            <h1>Contact Orpita</h1>
            <p className="jn-lead">
              Four doors, one community. Pick yours and we will take it from there.
            </p>
            <div className="jn-hero-actions">
              <a className="btn" href={`mailto:${EMAIL}`}>
                Email the team <Arrow />
              </a>
              <a className="btn s" href={`/${locale}/join/`}>
                Join the team
              </a>
            </div>
          </div>
        </header>

        <section className="jn-sec" id="doors" aria-labelledby="ct-doors-title">
          <div className="wrap">
            <h2 className="section-title" id="ct-doors-title">
              Four doors, one community
            </h2>
            <p className="jn-sec-lead">
              Each one goes to the right person, so nobody has to guess where to start.
            </p>
            <ul className="ct-grid">
              {CARDS.map((card) => (
                <li className="ct-card" key={card.title}>
                  <p className="ct-kicker">{card.kicker}</p>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <div className="ct-actions">
                    {card.actions.map((a) =>
                      a.internal ? (
                        <a className="btn sm" href={`/${locale}/${a.href}`} key={a.label}>
                          {a.label} <Arrow />
                        </a>
                      ) : (
                        <a
                          className="btn sm s"
                          href={a.href}
                          key={a.label}
                          rel="noopener noreferrer"
                          target={a.href.startsWith("mailto:") ? undefined : "_blank"}
                        >
                          {a.label} <ExtArrow />
                        </a>
                      ),
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="jn-sec" id="social" aria-labelledby="ct-social-title">
          <div className="wrap">
            <h2 className="section-title" id="ct-social-title">
              Orpita elsewhere
            </h2>
            <p className="jn-sec-lead">
              The same community, on the platforms we actually post to.
            </p>
            <ul className="ct-social-row">
              {SOCIALS.map((s) => (
                <li key={s.name}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer">
                    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={s.icon} />
                    </svg>
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="jn-sec jn-close" aria-labelledby="ct-close-title">
          <div className="wrap">
            <div className="jn-close-box">
              <h2 className="section-title" id="ct-close-title">
                Prefer email?
              </h2>
              <p className="jn-close-line">
                Write to us any time and someone from the team will reply.
              </p>
              <a className="btn" href={`mailto:${EMAIL}`}>
                {EMAIL} <Arrow />
              </a>
            </div>
          </div>
        </section>
      </main>
      <Footer messages={messages} />
    </>
  );
}
