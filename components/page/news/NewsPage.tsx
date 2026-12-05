import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import RevealMotion from "../../shared/RevealMotion";
import Nav from "@/components/shared/Nav";
import NewsGrid from "./NewsGrid";
import NewsFeatured from "./NewsFeatured";
import { FEATURED_NEWS, newsRows, shortDate } from "./data";

/** News index: header with numbers, featured articles, then (next batch) all news with filters. English text on both language routes for now. */
export default function NewsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = newsRows(locale);
  const featured = FEATURED_NEWS.map((s) => all.find((a) => a.slug === s)!).filter(Boolean);
  const events = all.filter((a) => a.kind === "event").length;
  const latest = shortDate(Math.max(...all.map((a) => a.time)));
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content" className="cp gm nw">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {messages.pages.home}
            </a>
            <h1>News</h1>
            <p className="gm-intro">Events, game news and devlogs from Orpita.</p>
            <ul className="gm-hero-stats">
              <li>
                <span>Articles</span>
                <b dir="ltr">{all.length}</b>
              </li>
              <li>
                <span>Events</span>
                <b dir="ltr">{events}</b>
              </li>
              <li>
                <span>Latest</span>
                <b className="nw-stat-date" dir="ltr">{latest}</b>
              </li>
            </ul>
          </div>
        </header>

        <section className="gm-sec gm-sec-feat" aria-label="Featured articles">
          <div className="wrap">
            <NewsFeatured items={featured} labels={{ read: "Read the article", published: "Published", type: "Type", season: "Season", dots: "Featured articles", prev: "Previous article", next: "Next article" }} />
          </div>
        </section>
        <section className="gm-sec" aria-labelledby="nw-all-title">
          <div className="wrap">
            <aside className="nw-seasons" aria-label="Seasons">
              <p>
                News tells you what happened. Seasons show what each one added up to: the games, the
                jams, the partnerships and the articles that came out of it.
              </p>
              <a className="btn sm" href={`/${locale}/seasons/`}>
                Browse the seasons <Arrow />
              </a>
            </aside>
            <h2 id="nw-all-title">All news</h2>
            <NewsGrid items={all} />
          </div>
        </section>
        <RevealMotion variant="games" />
      </main>
      <Footer messages={messages} />
    </>
  );
}
