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
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import { SITE } from "@/lib/site";
import EmailCopy from "./EmailCopy";
import { SOCIAL_LINKS } from "./socials";

const TEAM_MEMBER_LINKEDIN = "https://www.linkedin.com/in/amrelmahdy001";
const EMAIL = SITE.email;

/** One door per audience: a title, one line and two ways in, one primary and one quiet. */
const CARDS: {
  title: string;
  line: string;
  primary: { label: string; href: string; internal?: boolean };
  secondary: { label: string; href: string; internal?: boolean };
}[] = [
  {
    title: "Get to know the team",
    line: "Who we are, how we work and the team board, before you talk to anyone.",
    primary: { label: "About Orpita", href: "about/", internal: true },
    secondary: { label: "Talk to a team member", href: TEAM_MEMBER_LINKEDIN },
  },
  {
    title: "Join the Orpita team",
    line: "The season, the committees and how applying works, all in one place.",
    primary: { label: "Join page", href: "join/", internal: true },
    secondary: { label: "Email the team", href: `mailto:${EMAIL}` },
  },
  {
    title: "Partner with Orpita",
    line: "Volunteer work, civil initiatives and student activities.",
    primary: { label: "Talk to a team member", href: TEAM_MEMBER_LINKEDIN },
    secondary: { label: "Email the team", href: `mailto:${EMAIL}` },
  },
  {
    title: "Sponsor or offer a service",
    line: "Sponsorships, companies, products and services, straight to the team.",
    primary: { label: "Email the team", href: `mailto:${EMAIL}` },
    secondary: { label: "Talk to a team member", href: TEAM_MEMBER_LINKEDIN },
  },
];

/** Contact page: four doors, then the address once and the same social row the footer uses. */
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
            <p className="jn-lead">Four doors, one community. Pick the one that fits.</p>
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

        <section className="jn-sec" aria-label="Ways to reach us">
          <div className="wrap">
            <ul className="ct-grid">
              {CARDS.map((card) => (
                <li className="ct-card" key={card.title}>
                  <h2>{card.title}</h2>
                  <p>{card.line}</p>
                  <div className="ct-actions">
                    <a
                      className="btn"
                      href={card.primary.internal ? `/${locale}/${card.primary.href}` : card.primary.href}
                      {...(card.primary.internal || card.primary.href.startsWith("mailto:")
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      {card.primary.label} <Arrow />
                    </a>
                    <a
                      className="btn s"
                      href={card.secondary.internal ? `/${locale}/${card.secondary.href}` : card.secondary.href}
                      {...(card.secondary.internal || card.secondary.href.startsWith("mailto:")
                        ? {}
                        : { target: "_blank", rel: "noopener noreferrer" })}
                    >
                      {card.secondary.label}
                    </a>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="jn-sec ct-foot" aria-label="Email and social links">
          <div className="wrap">
            <p className="ct-mail-line">
              <span className="ct-mail-label">Email</span>
              <EmailCopy email={EMAIL} />
            </p>
            <div className="ct-socials">
              <ul className="of-icons">
                {SOCIAL_LINKS.map((s) => (
                  <li key={s.name}>
                    <a
                      className="of-ic"
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.name}
                      title={s.name}
                    >
                      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d={s.icon} />
                      </svg>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer messages={messages} />
    </>
  );
}
