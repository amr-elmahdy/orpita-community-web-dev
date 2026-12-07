/**
 * Seasons page (/en/seasons).
 *
 * The record of every season: what each one ran, what it made, where it competed, who it worked
 * with and who led it. The three-phase explanation of a season stays on the Join page; this page
 * links there instead of repeating it.
 */
import OverviewHero from "../../shared/OverviewHero";
import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import { getGame } from "@/content";
import { games, getGameFacts } from "@/content/games";
import { seasons } from "@/content/seasons";
import { team } from "@/content/team";
import { newsRows, type NewsRow } from "@/content/news/rows";
import SeasonTabs, { type SeasonView } from "./SeasonTabs";
import RevealMotion from "../../shared/RevealMotion";

/**
 * Banner sizes under /images/games/, read from each game's own entry rather than restated here.
 * The entry is where the file and its measured size already live, so a cover that is replaced
 * cannot leave this page reserving the wrong box.
 */
const GAME_IMG: Record<string, { width: number; height: number }> = Object.fromEntries(
  games.map((g) => [g.slug, { width: g.banner.width, height: g.banner.height }]),
);

/** Turn the season data into view models, pulling game, article and team details from their registries. */
const buildViews = (locale: Locale): SeasonView[] => {
  const news = newsRows(locale);
  const newsBySlug = new Map<string, NewsRow>(news.map((n) => [n.slug, n]));
  return seasons.map((s) => ({
    number: s.number,
    label: `Season ${s.number}`,
    range: s.range,
    badge: s.badge,
    tagline: s.tagline,
    summary: s.summary,
    notes: s.notes,
    members: s.members,
    poster: s.poster,
    board: [...(s.board ?? team), ...(s.boardExtra ?? [])].map((b) => ({
      name: b.name,
      role: b.role,
      photo: "photo" in b ? b.photo : undefined,
      alt: "alt" in b ? b.alt : undefined,
      linkedin: "linkedin" in b ? b.linkedin : undefined,
    })),
    best: s.best,
    games: s.games.map((g) => ({
      slug: g.slug,
      title: getGame(g.slug)?.title ?? g.slug,
      note: g.note,
      href: `/${locale}/games/${g.slug}/`,
      image: { src: getGameFacts(g.slug)?.image ?? "", ...(GAME_IMG[g.slug] ?? { width: 960, height: 540 }) },
    })),
    jams: s.jams,
    partners: s.partners,
    articles: s.articles.map((slug) => newsBySlug.get(slug)).filter((a): a is NewsRow => Boolean(a)),
  }));
};

const gameCount = new Set(seasons.flatMap((s) => s.games.map((g) => g.slug))).size;
const jamCount = new Set(seasons.flatMap((s) => s.jams.map((j) => j.name))).size;

export default function SeasonsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const views = buildViews(locale);
  return (
    <>
      <PageShell locale={locale} messages={messages} path="seasons/" mainClassName="cp gm sn">
        <OverviewHero
          locale={locale}
          homeLabel={messages.pages.home}
          title="Seasons of Orpita"
          introClassName="sn-lead"
          intro={
            <>
              Orpita runs in seasons. Each one trains a group, takes the work into jams and leaves
              games behind. Here is what every season did.
            </>
          }
          stats={[
            { label: "Seasons", value: seasons.length },
            { label: "Games", value: gameCount },
            { label: "Jams", value: jamCount },
          ]}
        />

        <section className="sn-sec" aria-label="The seasons">
          <div className="wrap">
            <SeasonTabs locale={locale} seasons={views} />
          </div>
        </section>

        <section className="sn-sec sn-next" aria-labelledby="sn-next-title">
          <div className="wrap">
            <div className="sn-next-grid">
              <div className="sn-next-card">
                <h2 id="sn-next-title">Join the next season</h2>
                <p>
                  Committees, the season countdown and the questions people ask before joining.
                </p>
                <a className="btn sm" href={`/${locale}/join/`}>
                  Join page <Arrow />
                </a>
              </div>
              <div className="sn-next-card">
                <h2>How a season works</h2>
                <p>Learn and train, take it into jams, then build original games. The full cycle.</p>
                <a className="btn sm s" href={`/${locale}/join/#how-season`}>
                  Read the cycle <Arrow />
                </a>
              </div>
            </div>
          </div>
        </section>
      </PageShell>
      <RevealMotion variant="seasons" />
    </>
  );
}
