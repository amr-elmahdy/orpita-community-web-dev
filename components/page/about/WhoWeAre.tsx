import type { Locale } from "@/i18n/config";
import AboutMedia from "./AboutMedia";

const COPY = {
  en: {
    title: "Who we are",
    paragraphs: [
      "Orpita Community is a game development community in Egypt, run by a volunteer team. Committees for game design, development, art, audio, media, HR and PR each have their own leads, and everyone here learns by making.",
      "Together the team runs the seasons: training sessions, our own jams, entries in GMTK and Brackeys, partnerships and events, and the games we publish. The people below are the ones leading that work.",
    ],
  },
  ar: {
    title: "إحنا مين",
    paragraphs: [
      "Orpita Community مجتمع تطوير ألعاب في مصر، بيديره فريق متطوعين. لجان تصميم الألعاب والتطوير والفن والصوت والميديا والموارد البشرية والعلاقات العامة، كل لجنة ليها اللي بيقودها، وكلنا هنا بنتعلم وإحنا بنشتغل بإيدينا.",
      "الفريق سوا بيدير السيزونات: سيشنات تدريب، وجامز بتاعتنا، ومشاركات في GMTK وBrackeys، وشراكات وفعاليات، والألعاب اللي بننشرها. والناس اللي تحت دول هما اللي بيقودوا الشغل ده.",
    ],
  },
};

/**
 * "Who we are": the media frame on one side, the plain text on the other.
 * It lives on the About page and is also the section that opens the home page's story,
 * so both read the same words.
 */
export default function WhoWeAre({
  pauseLabel,
  resumeLabel,
  locale = "en",
}: {
  pauseLabel: string;
  resumeLabel: string;
  locale?: Locale;
}) {
  const t = COPY[locale];
  return (
    <section className="ab-sec ab-who" id="who-we-are" aria-labelledby="ab-who-title">
      <div className="wrap">
        <div className="ab-split">
          <div className="ab-copy">
            <h2 className="section-title" id="ab-who-title">
              {t.title}
            </h2>
            {t.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <AboutMedia pauseLabel={pauseLabel} resumeLabel={resumeLabel} locale={locale} />
        </div>
      </div>
    </section>
  );
}
