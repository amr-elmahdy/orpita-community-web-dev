import PageShell from "../../shared/PageShell";
import OverviewHero from "../../shared/OverviewHero";
import OverviewSection from "../../shared/OverviewSection";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { ExternalIcon, ItchIcon } from "../icons/Icons";
import GamesFeatured from "./GamesFeatured";
import GamesGrid from "./GamesGrid";
import RevealMotion from "../../shared/RevealMotion";
import { FEATURED, overviewGames } from "@/content/games";
import { formatNumber } from "@/lib/format";

const ITCH_PROFILE = "https://orpita-community.itch.io/";

/** Games overview: header, two featured games, all games with filter and sort, and the itch banner. */
export default function GamesPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = overviewGames(locale, messages);
  const featured = FEATURED.map((slug) => all.find((game) => game.slug === slug)!).filter(Boolean);
  const jams = new Set(all.map((game) => game.jam)).size;
  const plays = all.reduce((sum, game) => sum + game.plays, 0);
  const platforms = messages.games.platforms as Record<string, string>;
  const year = new Date(Math.min(...all.map((game) => game.time))).getFullYear();
  return (
    <PageShell locale={locale} messages={messages} path="games/" mainClassName="cp gm">
      <OverviewHero
        locale={locale}
        homeLabel={messages.pages.home}
        title="Games"
        intro={
          <>
            Games our community made in game jams since {year}.
          </>
        }
        stats={[
          { label: "Games", value: all.length },
          { label: "Game jams", value: jams },
          { label: "Plays", value: formatNumber(plays) },
        ]}
      />

      <OverviewSection className="gm-sec-feat" label="Featured games">
        <GamesFeatured
          items={featured}
          labels={{ platforms, plays: "Plays", rating: "Rating", jam: "Game jam", primary: "Explore the game", secondary: "How we made it", dots: "Featured games", prev: "Previous game", next: "Next game" }}
        />
      </OverviewSection>

      <OverviewSection labelledBy="gm-all-title">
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
      </OverviewSection>

      <OverviewSection className="gm-sec-cta">
        <a className="gm-itch" href={ITCH_PROFILE} target="_blank" rel="noopener noreferrer">
          <span className="gm-itch-ico">
            <ItchIcon />
          </span>
          <span className="gm-itch-text">Visit our page on itch.io</span>
          <ExternalIcon />
        </a>
      </OverviewSection>
      <RevealMotion variant="games" />
    </PageShell>
  );
}
