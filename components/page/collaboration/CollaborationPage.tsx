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
    proofTitle: "Partners we have already worked with",
    proof: ["FCAI-CU Game Development Club — joint game jam", "Paradox Team — community collaboration", "Reflections of Her — shared event"],
    processTitle: "How it starts",
    process: ["Email us who you are and what you have in mind.", "We agree the format: workshop, jam, session or sponsorship.", "We run it together and publish the results."],
    pressTitle: "Press facts",
    press: "Orpita Community is a volunteer Egyptian game development community founded in May 2025 in Alexandria, working remotely across Egypt. Five published jam games, two completed seasons, Season 3 starting 15 January 2027.",
    presskit: "Open the presskit folder",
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
    title: "شراكات",
    lead: "Orpita بتكبر بالشركاء. كده بنشتغل مع الجامعات والمجتمعات والرعاة والمنتورز.",
    waysLabel: "سكك الشراكة",
    proofTitle: "شركاء اشتغلنا معاهم قبل كده",
    proof: ["FCAI-CU Game Development Club — جام ألعاب مشترك", "Paradox Team — تعاون مجتمعي", "Reflections of Her — فعالية مشتركة"],
    processTitle: "بنبدأ إزاي",
    process: ["ابعت إيميل قولنا إنت مين وعندك إيه في دماغك.", "نتفق على الشكل: ورشة أو جام أو سيشن أو رعاية.", "بننفذ مع بعض وبننشر النتايج."],
    pressTitle: "حقائق للصحافة",
    press: "Orpita Community مجتمع تطوعي مصري لتطوير الألعاب، اتأسس في مايو 2025 في إسكندرية وبيشتغل عن بُعد في مصر كلها. خمس ألعاب جام منشورة، سيزونين خلصوا، وسيزون 3 بيبدأ يوم 15 يناير 2027.",
    presskit: "افتح فولدر البرس كيت",
    emailTeam: "ابعت إيميل للفريق",
    tellUs: "قولنا إنت مين وعندك إيه في دماغك: ",
    ways: [
      { title: "الجامعات والأنشطة الطلابية", line: "ورش وكلام وجامز ألعاب مشتركة مع نوادي الطلبة والكليات." },
      { title: "المجتمعات والمبادرات", line: "شغل تطوعي ومبادرات مجتمعية وفعاليات مشتركة مع مجتمعات تانية." },
      { title: "الرعاة والخدمات", line: "رعايات وأدوات وأماكن وخدمات تساعد السيزون يمشي." },
      { title: "المنتورز والمتكلمين", line: "سيشنات وريفيوهات من ناس شغالة في الألعاب." },
    ],
  },
};

/** Collaboration: who we partner with and how to start. */
export default function CollaborationPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = COPY[locale];
  return (
    <PageShell locale={locale} messages={messages} path="collaboration/" mainClassName="cp jn ct">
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
          <h2 style={{ marginTop: 56 }}>{t.proofTitle}</h2>
          <ul>{t.proof.map((x) => <li key={x}>{x}</li>)}</ul>
          <h2 style={{ marginTop: 40 }}>{t.processTitle}</h2>
          <ol>{t.process.map((x) => <li key={x}>{x}</li>)}</ol>
          <h2 style={{ marginTop: 40 }}>{t.pressTitle}</h2>
          <p style={{ maxWidth: 720 }}>{t.press}</p>
          <Button variant="secondary" href={SITE.pressKit} external dataTrack="presskit">{t.presskit} <Arrow /></Button>
        </div>
      </section>
    </PageShell>
  );
}
