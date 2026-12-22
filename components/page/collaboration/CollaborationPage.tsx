import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import Button from "../../shared/Button";
import Arrow from "../../shared/Arrow";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

const WAYS = [
  { title: "Universities and student activities", line: "Workshops, talks and joint game jams with student clubs and faculties." },
  { title: "Communities and initiatives", line: "Volunteer work, civil initiatives and shared events with other communities." },
  { title: "Sponsors and services", line: "Sponsorships, tools, venues and services that help the season run." },
  { title: "Mentors and speakers", line: "Sessions and reviews from people working in games." },
];

/** Collaboration: who we partner with and how to start. */
export default function CollaborationPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <PageShell locale={locale} messages={messages} mainClassName="cp jn ct">
      <PageHero locale={locale} title="Collaboration">
        <p>Orpita grows with partners. Here is how we work with universities, communities, sponsors and mentors.</p>
      </PageHero>
      <section className="jn-sec" aria-label="Ways to collaborate">
        <div className="wrap">
          <ul className="ct-grid">
            {WAYS.map((way) => (
              <li className="ct-card" key={way.title}>
                <h2>{way.title}</h2>
                <p>{way.line}</p>
                <div className="ct-actions">
                  <Button variant="primary" href={`mailto:${SITE.email}`}>Email the team <Arrow /></Button>
                </div>
              </li>
            ))}
          </ul>
          <p className="ct-email">Tell us who you are and what you have in mind: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
      </section>
    </PageShell>
  );
}
