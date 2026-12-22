/**
 * Contact page (/en/contact).
 *
 * Four routing cards, one per audience Amr listed (29 Nov): the curious, people who want to join,
 * partnerships, and sponsors/business. There is no contact form on purpose: each card sends people
 * to the right door instead of one shared inbox form, and every email goes to the official address.
 * "Talk to a team member" opens Amr's LinkedIn until Orpita has a PR head (Amr, 30 Nov).
 */
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import { SITE } from "@/lib/site";
import SocialLinks from "../../shared/SocialLinks";

const TEAM_MEMBER_LINKEDIN = "https://www.linkedin.com/in/amrelmahdy001";
const EMAIL = SITE.email;

type Card = {
  title: string;
  line: string;
  primary: { label: string; href: string; internal?: boolean };
  secondary: { label: string; href: string; internal?: boolean };
};

/** One door per audience: a title, one line and two ways in, one primary and one quiet. */
const CARDS: Record<Locale, Card[]> = {
  en: [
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
  ],
  ar: [
    {
      title: "اتعرف على الفريق",
      line: "إحنا مين، وبنشتغل إزاي، ولوحة الفريق، قبل ما تكلم أي حد.",
      primary: { label: "عن Orpita", href: "about/", internal: true },
      secondary: { label: "كلم حد من الفريق", href: TEAM_MEMBER_LINKEDIN },
    },
    {
      title: "انضم لفريق Orpita",
      line: "السيزون واللجان والتقديم بيشتغل إزاي، كل ده في مكان واحد.",
      primary: { label: "صفحة الانضمام", href: "join/", internal: true },
      secondary: { label: "ابعت إيميل للفريق", href: `mailto:${EMAIL}` },
    },
    {
      title: "اعمل شراكة مع Orpita",
      line: "شغل تطوعي ومبادرات مدنية وأنشطة طلابية.",
      primary: { label: "كلم حد من الفريق", href: TEAM_MEMBER_LINKEDIN },
      secondary: { label: "ابعت إيميل للفريق", href: `mailto:${EMAIL}` },
    },
    {
      title: "ارعى أو قدم خدمة",
      line: "رعايات وشركات ومنتجات وخدمات، على طول للفريق.",
      primary: { label: "ابعت إيميل للفريق", href: `mailto:${EMAIL}` },
      secondary: { label: "كلم حد من الفريق", href: TEAM_MEMBER_LINKEDIN },
    },
  ],
};

const COPY = {
  en: { waysLabel: "Ways to reach us" },
  ar: { waysLabel: "طرق توصلنا بيها" },
};

/** Contact page: four doors, then the address once and the same social row the footer uses. */
export default function ContactPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <>
      <PageShell locale={locale} messages={messages} mainClassName="cp jn ct">
        <header className="jn-hero">
          <div className="jn-hero-body wrap">
            <h1>{messages.copy.contactTitle}</h1>
            <p className="jn-lead">{messages.copy.contactLead}</p>
            <div className="jn-hero-actions">
              <Button variant="primary" href={`mailto:${EMAIL}`}>{`${messages.copy.contactEmail} `}<Arrow />
              </Button>
              <Button variant="secondary" href={`/${locale}/join/`}>{messages.copy.contactJoin}</Button>
            </div>
          </div>
        </header>

        <section className="jn-sec" aria-label={COPY[locale].waysLabel}>
          <div className="wrap">
            <ul className="ct-grid">
              {CARDS[locale].map((card) => (
                <li className="ct-card" key={card.title}>
                  <h2>{card.title}</h2>
                  <p>{card.line}</p>
                  <div className="ct-actions">
                    <Button
                      variant="primary"
                      href={card.primary.internal ? `/${locale}/${card.primary.href}` : card.primary.href}
                      external={!card.primary.internal && !card.primary.href.startsWith("mailto:")}
                    >
                      {card.primary.label} <Arrow />
                    </Button>
                    <Button
                      variant="secondary"
                      href={card.secondary.internal ? `/${locale}/${card.secondary.href}` : card.secondary.href}
                      external={!card.secondary.internal && !card.secondary.href.startsWith("mailto:")}
                    >
                      {card.secondary.label}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
            <p className="ct-email"><a href={`mailto:${EMAIL}`}>{EMAIL}</a></p>
            <SocialLinks locale={locale} />
          </div>
        </section>
      </PageShell>
    </>
  );
}
