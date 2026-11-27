import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../../Footer";
import Arrow from "../../Arrow";
import CtaBanner from "../article/CtaBanner";
import SubNav from "../SubNav";
import GamesFeatured from "./GamesFeatured";
import GamesGrid from "./GamesGrid";
import GamesMotion from "./GamesMotion";
import { FEATURED, num, overviewGames } from "./data";

const ITCH_PROFILE = "https://orpita-community.itch.io/";

/** Games overview: hero, two featured games, all games with filter and sort, timeline, jam placings, closing banner. English text on both language routes until the Arabic text exists. */
export default function GamesPage({ locale, m }: { locale: Locale; m: Messages }) {
  const all = overviewGames(locale);
  const featured = FEATURED.map((s) => all.find((g) => g.slug === s)!).filter(Boolean);
  const genres = [...new Set(all.map((g) => g.badges[0]))];
  const chronological = [...all].sort((a, b) => a.time - b.time);
  const jams = new Set(all.map((g) => g.jam)).size;
  const plays = all.reduce((s, g) => s + g.plays, 0);
  const placed = chronological.filter((g) => g.placing);
  const platforms = m.games.platforms as Record<string, string>;
  const year = new Date(chronological[0].time).getFullYear();
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="games/" />
      <main id="main-content" className="cp gm">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {m.pages.home}
            </a>
            <h1>Games</h1>
            <p className="gm-intro">Games our community made in game jams since {year}.</p>
            <ul className="gm-hero-stats">
              <li>
                <b>{all.length}</b> games
              </li>
              <li>
                <b>{jams}</b> game jams
              </li>
              <li>
                <b>{num(plays)}</b> plays
              </li>
            </ul>
          </div>
        </header>

        <section className="gm-sec gm-sec-feat" aria-label="Featured games">
          <div className="wrap">
            <GamesFeatured items={featured} labels={{ platforms, plays: "Players", rating: "Rating", jam: "Game jam", primary: "Explore the game", secondary: "How we made it", dots: "Featured games" }} />
          </div>
        </section>

        <section className="gm-sec" aria-labelledby="gm-all-title">
          <div className="wrap">
            <h2 id="gm-all-title">All games</h2>
            <GamesGrid
              items={all}
              genres={genres}
              labels={{ platforms, sort: "Sort", sortOptions: { new: "Newest", rating: "Top rated", plays: "Most played", az: "A to Z" }, filter: "Filter by genre", all: "All", plays: "players", rating: "rating", view: "See this game", play: "Play", none: "" }}
            />
          </div>
        </section>

        <section className="gm-sec" aria-labelledby="gm-tl-title">
          <div className="wrap gm-narrow">
            <h2 id="gm-tl-title">Timeline</h2>
            <ol className="gm-tl">
              {chronological.map((g) => (
                <li key={g.slug}>
                  <span className="gm-tl-dot" aria-hidden="true" />
                  <span className="gm-tl-date mono">{g.published}</span>
                  <a className="gm-tl-card glass" href={g.gameHref}>
                    <img src={g.icon} width={48} height={48} alt="" loading="lazy" />
                    <span>
                      <b>{g.title}</b>
                      <small>{g.jam}</small>
                    </span>
                    <Arrow />
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="gm-sec" aria-labelledby="gm-res-title">
          <div className="wrap gm-narrow">
            <h2 id="gm-res-title">Jam results</h2>
            <ul className="gm-res">
              {placed.map((g) => (
                <li key={g.slug} className="glass">
                  <span className="gm-res-name">{g.title}</span>
                  <strong>{g.placing!.text}</strong>
                  <span className="gm-res-of">of {num(g.placing!.entries)} entries</span>
                  <small>{g.jam}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="gm-sec gm-sec-cta">
          <div className="wrap gm-narrow">
            <CtaBanner label="See all games on itch.io" href={ITCH_PROFILE} external sourceWord="Source" />
          </div>
        </section>
        <GamesMotion />
      </main>
      <Footer m={m} />
    </>
  );
}
