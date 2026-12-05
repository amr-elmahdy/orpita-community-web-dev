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
import ContactConnect from "./ContactConnect";

const TEAM_MEMBER_LINKEDIN = "https://www.linkedin.com/in/amrelmahdy001";
const EMAIL = SITE.email;

/** One door per audience: a title, one line and one way in. */
const CARDS: { title: string; line: string; label: string; href: string; internal?: boolean }[] = [
  {
    title: "Get to know the team",
    line: "Who we are, how we work and the team board.",
    label: "About Orpita",
    href: "about/",
    internal: true,
  },
  {
    title: "Join the Orpita team",
    line: "The season, the committees and how applying works.",
    label: "Join page",
    href: "join/",
    internal: true,
  },
  {
    title: "Partner with Orpita",
    line: "Volunteer work, civil initiatives and student activities.",
    label: "Talk to a team member",
    href: TEAM_MEMBER_LINKEDIN,
  },
  {
    title: "Sponsor or offer a service",
    line: "Sponsorships, companies, products and services.",
    label: "Email the team",
    href: "#email",
  },
];

/** Contact page: one hero, four doors, the social row and the address once, at the end. */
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
              <a className="ct-inline" href={`/${locale}/join/`}>
                or join the team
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
                  <a
                    className="ct-link"
                    href={card.internal ? `/${locale}/${card.href}` : card.href}
                    {...(card.internal || card.href.startsWith("#")
                      ? {}
                      : { target: "_blank", rel: "noopener noreferrer" })}
                  >
                    {card.label} <Arrow />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <ContactConnect locale={locale} />
      </main>
      <Footer messages={messages} />
    </>
  );
}
