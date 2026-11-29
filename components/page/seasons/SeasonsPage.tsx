/**
 * Seasons page (/en/seasons, /ar/seasons). English copy on both routes until the Arabic text exists.
 *
 * The record of every season: what each one ran, what it made, where it competed, who it worked
 * with and what was written about it. The three-phase explanation of a season stays on the Join
 * page; this page links there instead of repeating it.
 */
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import { getArticle, getGame } from "@/content";
import { seasons } from "@/data/seasons";
import SeasonTabs, { type SeasonView } from "./SeasonTabs";

/** Turn the season data into view models, pulling game and article titles from the content registry. */
const views: SeasonView[] = seasons.map((s) => ({
  number: s.number,
  label: `Season ${s.number}`,
  range: s.range,
  badge: s.badge,
  tagline: s.tagline,
  summary: s.summary,
  notes: s.notes,
  games: s.games.map((g) => ({ slug: g.slug, title: getGame(g.slug)?.title ?? g.slug, note: g.note })),
  jams: s.jams,
  partners: s.partners,
  articles: s.articles.map((slug) => ({ slug, title: getArticle(slug)?.text.en.title ?? slug })),
}));

const gameCount = new Set(seasons.flatMap((s) => s.games.map((g) => g.slug))).size;
const jamCount = new Set(seasons.flatMap((s) => s.jams.map((j) => j.name))).size;

export default function SeasonsPage({ locale, m }: { locale: Locale; m: Messages }) {
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="seasons/" />
      <main id="main-content" className="cp gm sn" lang="en" dir="ltr">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {m.pages.home}
            </a>
            <span className="mono">Seasons</span>
            <h1>Seasons of Orpita</h1>
            <p className="sn-lead">
              Orpita runs in seasons. Each one trains a group, takes the work into jams and leaves
              games behind. Here is what every season did.
            </p>
            <ul className="gm-hero-stats">
              <li>
                <span>Seasons</span>
                <b dir="ltr">{seasons.length}</b>
              </li>
              <li>
                <span>Games</span>
                <b dir="ltr">{gameCount}</b>
              </li>
              <li>
                <span>Jams</span>
                <b dir="ltr">{jamCount}</b>
              </li>
            </ul>
          </div>
        </header>

        <section className="sn-sec" aria-label="The seasons">
          <div className="wrap">
            <SeasonTabs locale={locale} seasons={views} />
          </div>
        </section>

        <section className="sn-sec sn-next" aria-labelledby="sn-next-title">
          <div className="wrap">
            <div className="sn-next-grid">
              <div className="sn-next-card">
                <span className="mono">Next</span>
                <h2 id="sn-next-title">Join the next season</h2>
                <p>
                  Committees, the four steps to join and the answers people ask for before applying.
                </p>
                <a className="btn sm" href={`/${locale}/join/`}>
                  Join page <Arrow />
                </a>
              </div>
              <div className="sn-next-card">
                <span className="mono">The cycle</span>
                <h2>How a season works</h2>
                <p>Learn and train, take it into jams, then build original games. The full cycle.</p>
                <a className="btn sm s" href={`/${locale}/join/#how`}>
                  Read the cycle <Arrow />
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer m={m} />
    </>
  );
}
