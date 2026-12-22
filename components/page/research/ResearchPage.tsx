import PageHero from "../../shared/PageHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { researchText } from "./content";

const COPY = {
  en: {
    title: "Game industry research",
    intro: "Market studies and a closer look at what players want from the games we make.",
  },
  ar: {
    title: "أبحاث الألعاب",
    intro: "دراسات سوق ونظرة أقرب على اللاعبين عايزين إيه من الألعاب اللي بنعملها.",
  },
};

/**
 * Game industry research: the News page shell with the listing and the filters left out, because
 * there is nothing to list yet. The middle carries one line and one paragraph and nothing else.
 */
export default function ResearchPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = researchText[locale];
  const copy = COPY[locale];
  return (
    <>
      <PageShell locale={locale} messages={messages} path="game-research/" mainClassName="cp gm rs">
        <PageHero locale={locale} title={copy.title}>
            <p className="gm-intro">{copy.intro}</p>
          </PageHero>

        <section className="gm-sec rs-empty" aria-labelledby="rs-empty-line">
          <div className="wrap">
            <p className="rs-line" id="rs-empty-line">
              {t.line}
            </p>
            <p className="rs-text">
              {t.text}
            </p>
          </div>
        </section>
      </PageShell>
    </>
  );
}
