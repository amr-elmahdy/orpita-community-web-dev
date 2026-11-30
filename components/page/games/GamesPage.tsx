import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../../shared/Footer";
import Arrow from "../../shared/Arrow";
import { ExternalIcon, ItchIcon } from "../Icons";
import SubNav from "../SubNav";
import GamesFeatured from "./GamesFeatured";
import GamesGrid from "./GamesGrid";
import RevealMotion from "../../shared/RevealMotion";
import { FEATURED, overviewGames } from "./data";
import { formatNumber } from "@/lib/format";

const ITCH_PROFILE = "https://orpita-community.itch.io/";

/** Games overview: hero, two featured games, all games with filter and sort, timeline, jam placings, closing banner. English text on both language routes until the Arabic text exists. */
export default function GamesPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = overviewGames(locale);
  const featured = FEATURED.map((s) => all.find((g) => g.slug === s)!).filter(Boolean);
  const jams = new Set(all.map((g) => g.jam)).size;
  const plays = all.reduce((s, g) => s + g.plays, 0);
  const platforms = messages.games.platforms as Record<string, string>;
  const year = new Date(Math.min(...all.map((g) => g.time))).getFullYear();
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} messages={messages} path="games/" />
      <main id="main-content" className="cp gm">
        <header className="gm-hero">
          <span className="gm-hero-glow" aria-hidden="true" />
          <div className="gm-hero-body wrap">
            <a className="ar-back" href={`/${locale}/`}>
              <Arrow /> {messages.pages.home}
            </a>
            <h1>Games</h1>
            <p className="gm-intro">Games our community made in game jams since {year}.</p>
            <ul className="gm-hero-stats">
              <li>
                <span>Games</span>
                <b dir="ltr">{all.length}</b>
              </li>
              <li>
                <span>Game jams</span>
                <b dir="ltr">{jams}</b>
              </li>
              <li>
                <span>Plays</span>
                <b dir="ltr">{formatNumber(plays)}</b>
              </li>
            </ul>
          </div>
        </header>

        <section className="gm-sec gm-sec-feat" aria-label="Featured games">
          <div className="wrap">
            <GamesFeatured items={featured} labels={{ platforms, plays: "Plays", rating: "Rating", jam: "Game jam", primary: "Explore the game", secondary: "How we made it", dots: "Featured games", prev: "Previous game", next: "Next game" }} />
          </div>
        </section>

        <section className="gm-sec" aria-labelledby="gm-all-title">
          <div className="wrap">
            <h2 id="gm-all-title">All games</h2>
            <GamesGrid
              items={all}
              labels={{
                platforms,
                sort: "Sort",
                sortOptions: { new: "Newest", rating: "Top rated", plays: "Most played", az: "A to Z" },
                filter: "Filter",
                kinds: { all: "All games", jam: "Game jam games", original: "Original games" },
                show: "Per page",
                counts: ["3", "6", "9", "12"],
                plays: "plays",
                rating: "rating",
                view: "See this game",
                play: "Play",
                empty: "No games here yet.",
                pages: "Pages",
                page: "Page",
                prev: "Previous page",
                next: "Next page",
              }}
            />
          </div>
        </section>

        <section className="gm-sec gm-sec-cta">
          <div className="wrap">
            <a className="gm-itch" href={ITCH_PROFILE} target="_blank" rel="noopener noreferrer">
              <span className="gm-itch-ico">
                <ItchIcon />
              </span>
              <span className="gm-itch-text">Visit our page on itch.io</span>
              <ExternalIcon />
            </a>
          </div>
        </section>
        <RevealMotion variant="games" />
      </main>
      <Footer messages={messages} />
    </>
  );
}
