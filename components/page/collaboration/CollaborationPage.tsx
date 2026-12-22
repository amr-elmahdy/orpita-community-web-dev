import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import Button from "../../shared/Button";
import Arrow from "../../shared/Arrow";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";

const COPY = {
  en: {
    title: "Collaboration",
    lead: "Orpita grows with partners. Here is how we work with universities, communities, sponsors and mentors.",
    waysLabel: "Ways to collaborate",
    emailTeam: "Email the team",
    tellUs: "Tell us who you are and what you have in mind: ",
    ways: [
      { title: "Universities and student activities", line: "Workshops, talks and joint game jams with student clubs and faculties." },
      { title: "Communities and initiatives", line: "Volunteer work, civil initiatives and shared events with other communities." },
      { title: "Sponsors and services", line: "Sponsorships, tools, venues and services that help the season run." },
      { title: "Mentors and speakers", line: "Sessions and reviews from people working in games." },
    ],
  },
  ar: {
    title: "التعاون",
    lead: "Orpita بتكبر بالشركاء. كده بنشتغل مع الجامعات والمجتمعات والرعاة والمنتورز.",
    waysLabel: "طرق التعاون",
    emailTeam: "ابعت إيميل للفريق",
    tellUs: "قولنا إنت مين وعندك إيه في دماغك: ",
    ways: [
      { title: "الجامعات والأنشطة الطلابية", line: "ورش وكلام وجامز ألعاب مشتركة مع نوادي الطلبة والكليات." },
      { title: "المجتمعات والمبادرات", line: "شغل تطوعي ومبادرات مدنية وفعاليات مشتركة مع مجتمعات تانية." },
      { title: "الرعاة والخدمات", line: "رعايات وأدوات وأماكن وخدمات تساعد السيزون يمشي." },
      { title: "المنتورز والمتكلمين", line: "سيشنات وريفيوهات من ناس شغالة في الألعاب." },
    ],
  },
};

/** Collaboration: who we partner with and how to start. */
export default function CollaborationPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = COPY[locale];
  return (
    <PageShell locale={locale} messages={messages} mainClassName="cp jn ct">
      <PageHero locale={locale} title={t.title}>
        <p>{t.lead}</p>
      </PageHero>
      <section className="jn-sec" aria-label={t.waysLabel}>
        <div className="wrap">
          <ul className="ct-grid">
            {t.ways.map((way) => (
              <li className="ct-card" key={way.title}>
                <h2>{way.title}</h2>
                <p>{way.line}</p>
                <div className="ct-actions">
                  <Button variant="primary" href={`mailto:${SITE.email}`}>{t.emailTeam} <Arrow /></Button>
                </div>
              </li>
            ))}
          </ul>
          <p className="ct-email">{t.tellUs}<a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
        </div>
      </section>
    </PageShell>
  );
}
