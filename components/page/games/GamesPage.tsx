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

const copy = {
  en: {
    title: "Games",
    intro: (year: number) => <>Games our community made in game jams since {year}.</>,
    statGames: "Games",
    statJams: "Game jams",
    statPlays: "Plays",
    featured: "Featured games",
    plays: "Plays",
    rating: "Rating",
    jam: "Game jam",
    primary: "Explore the game",
    secondary: "How we made it",
    prevGame: "Previous game",
    nextGame: "Next game",
    all: "All games",
    sort: "Sort",
    sortOptions: { new: "Newest", rating: "Top rated", plays: "Most played", az: "A to Z" },
    filter: "Filter",
    kinds: { all: "All games", jam: "Game jam games", original: "Original games" },
    show: "Per page",
    playsLower: "plays",
    ratingLower: "rating",
    view: "See this game",
    play: "Play",
    empty: "No games here yet.",
    pages: "Pages",
    page: "Page",
    prev: "Previous page",
    next: "Next page",
    itch: "Visit our page on itch.io",
  },
  ar: {
    title: "الألعاب",
    intro: (year: number) => <>ألعاب مجتمعنا عملها في جامز ألعاب من {year}.</>,
    statGames: "ألعاب",
    statJams: "جامز ألعاب",
    statPlays: "مرات لعب",
    featured: "ألعاب مميزة",
    plays: "مرات اللعب",
    rating: "التقييم",
    jam: "جام اللعبة",
    primary: "استكشف اللعبة",
    secondary: "عملناها إزاي",
    prevGame: "اللعبة اللي قبل",
    nextGame: "اللعبة اللي بعد",
    all: "كل الألعاب",
    sort: "الترتيب",
    sortOptions: { new: "الأجدد", rating: "الأعلى تقييم", plays: "الأكتر لعب", az: "من A لـZ" },
    filter: "الفلتر",
    kinds: { all: "كل الألعاب", jam: "ألعاب الجامز", original: "ألعاب أصلية" },
    show: "في الصفحة",
    playsLower: "مرة لعب",
    ratingLower: "تقييم",
    view: "شوف اللعبة دي",
    play: "العب",
    empty: "لسه مفيش ألعاب هنا.",
    pages: "الصفحات",
    page: "صفحة",
    prev: "الصفحة اللي قبل",
    next: "الصفحة اللي بعد",
    itch: "زور صفحتنا على itch.io",
  },
};

/** Games overview: header, two featured games, all games with filter and sort, and the itch banner. */
export default function GamesPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = overviewGames(locale, messages);
  const featured = FEATURED.map((slug) => all.find((game) => game.slug === slug)!).filter(Boolean);
  const jams = new Set(all.map((game) => game.jam)).size;
  const plays = all.reduce((sum, game) => sum + game.plays, 0);
  const platforms = messages.games.platforms as Record<string, string>;
  const year = new Date(Math.min(...all.map((game) => game.time))).getFullYear();
  const t = copy[locale];
  return (
    <PageShell locale={locale} messages={messages} path="games/" mainClassName="cp gm">
      <OverviewHero
        locale={locale}
        title={t.title}
        intro={t.intro(year)}
        stats={[
          { label: t.statGames, value: all.length },
          { label: t.statJams, value: jams },
          { label: t.statPlays, value: formatNumber(plays) },
        ]}
      />

      <OverviewSection className="gm-sec-feat" label={t.featured}>
        <GamesFeatured
          items={featured}
          locale={locale}
          labels={{ platforms, plays: t.plays, rating: t.rating, jam: t.jam, primary: t.primary, secondary: t.secondary, dots: t.featured, prev: t.prevGame, next: t.nextGame }}
        />
      </OverviewSection>

      <OverviewSection labelledBy="gm-all-title">
        <h2 id="gm-all-title">{t.all}</h2>
        <GamesGrid
          items={all}
          labels={{
            platforms,
            sort: t.sort,
            sortOptions: t.sortOptions,
            filter: t.filter,
            kinds: t.kinds,
            show: t.show,
            counts: ["3", "6", "9", "12"],
            plays: t.playsLower,
            rating: t.ratingLower,
            view: t.view,
            play: t.play,
            empty: t.empty,
            pages: t.pages,
            page: t.page,
            prev: t.prev,
            next: t.next,
          }}
        />
      </OverviewSection>

      <OverviewSection className="gm-sec-cta">
        <a className="gm-itch" href={ITCH_PROFILE} target="_blank" rel="noopener noreferrer">
          <span className="gm-itch-ico">
            <ItchIcon />
          </span>
          <span className="gm-itch-text">{t.itch}</span>
          <ExternalIcon />
        </a>
      </OverviewSection>
      <RevealMotion variant="games" />
    </PageShell>
  );
}
