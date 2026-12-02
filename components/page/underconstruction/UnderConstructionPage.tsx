/* eslint-disable @next/next/no-html-link-for-pages -- the locale and hash links are full
   navigations on purpose, and /identity/uc.js enhances these plain anchors after load. */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";

/** Landing page for links to pages that are not built yet. English copy on both routes. */
export default function UnderConstructionPage({
  locale,
  messages,
}: {
  locale: Locale;
  messages: Messages;
}) {
  return (
    <>
      {/* Same bar as the home page. /identity/uc.js turns it into the new navigation. */}
      <nav>
        <img alt="Orpita" src="/images/orpita.webp" />
        <div className="nl">
          <a href={`/${locale}/#games`}>Games</a>
          <a href={`/${locale}/#story`}>Story</a>
        </div>
        <div className="nr">
          <div className="lang" role="group" aria-label={messages.nav.language}>
            <a
              className="on"
              aria-current="true"
              hrefLang="en"
              lang="en"
              title={messages.nav.enLabel}
              href={"/en/"}
            >
              EN
            </a>
            <a hrefLang="ar" lang="ar" title={messages.nav.arLabel} href={"/ar/"}>
              AR
            </a>
          </div>
          <a className="btn sm" href={`/${locale}/#join`}>
            Join
            <Arrow />
          </a>
        </div>
      </nav>
      <main id="main-content">
        <span
          className="hero9"
          style={{ display: "none" }}
          aria-hidden="true"
        />
        <section className="orp-uc">
          <div className="box">
            <img src="/images/orpita.webp" alt="Orpita" />
            <span className="mono">UNDER CONSTRUCTION</span>
            <h1>This page is under construction</h1>
            <p>
              We are still building it. Meanwhile, explore our games or read the
              latest news.
            </p>
            <div className="acts">
              <a className="btn" href={`/${locale}/`}>
                Back to home
                <Arrow />
              </a>
              <a className="btn s" href={`/${locale}/games/`}>
                Explore games
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="orp-footed" suppressHydrationWarning>
        <div className="wrap" style={{ display: "none" }} />
      </footer>
    </>
  );
}
