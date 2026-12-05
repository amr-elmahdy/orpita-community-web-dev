import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import { researchText } from "./content";

/**
 * Game industry research: the News page shell with the listing and the filters left out, because
 * there is nothing to list yet. The middle carries one line and one paragraph and nothing else.
 */
export default function ResearchPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = researchText[locale];
  const dir = locale === "ar" ? "rtl" : undefined;
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} messages={messages} path="game-research/" />
      <main id="main-content" className="cp gm rs">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {messages.pages.home}
            </a>
            <h1>Game industry research</h1>
            <p className="gm-intro">Market studies and a closer look at what players want from the games we make.</p>
          </div>
        </header>

        <section className="gm-sec rs-empty" aria-labelledby="rs-empty-line">
          <div className="wrap">
            <p className="rs-line" id="rs-empty-line" dir={dir}>
              {t.line}
            </p>
            <p className="rs-text" dir={dir}>
              {t.text}
            </p>
          </div>
        </section>
      </main>
      <Footer messages={messages} />
    </>
  );
}
