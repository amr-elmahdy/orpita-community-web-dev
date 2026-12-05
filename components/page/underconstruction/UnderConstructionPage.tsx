import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import Nav from "../../shared/Nav";

/** Landing page for links to pages that are not built yet. English copy on both routes. */
export default function UnderConstructionPage({ locale }: { locale: Locale }) {
  const messages = getMessages("en");
  return (
    <>
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content">
        <span
          className="hero9"
          style={{ display: "none" }}
          aria-hidden="true"
        />
        <section className="orp-uc">
          <div className="box">
            <img src="/images/orpita.webp" alt="Orpita" />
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
      <Footer messages={messages} />
    </>
  );
}
