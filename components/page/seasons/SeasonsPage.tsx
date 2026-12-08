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
import { overviewGames, type OverviewGame } from "@/content/games";
import { seasons } from "@/content/seasons";
import { team } from "@/content/team";
import { newsRows, type NewsRow } from "@/content/news/rows";
import SeasonTabs, { type SeasonView } from "./SeasonTabs";
import RevealMotion from "../../shared/RevealMotion";

/** Turn the season data into view models, pulling game, article and team details from their registries. */
const buildViews = (locale: Locale, messages: Messages): SeasonView[] => {
  const gamesBySlug = new Map<string, OverviewGame>(overviewGames(locale, messages).map((g) => [g.slug, g]));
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
    games: s.games.flatMap((g) => {
      const game = gamesBySlug.get(g.slug);
      return game ? [{ game, note: g.note }] : [];
    }),
    jams: s.jams,
    partners: s.partners,
    articles: s.articles.map((slug) => newsBySlug.get(slug)).filter((a): a is NewsRow => Boolean(a)),
  }));
};

const gameCount = new Set(seasons.flatMap((s) => s.games.map((g) => g.slug))).size;
const jamCount = new Set(seasons.flatMap((s) => s.jams.map((j) => j.name))).size;

export default function SeasonsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const views = buildViews(locale, messages);
  return (
    <>
      <PageShell locale={locale} messages={messages} path="seasons/" mainClassName="cp gm sn">
        <OverviewHero
          locale={locale}
          homeLabel={messages.pages.home}
          title="Seasons of Orpita"
          introClassName="sn-lead"
          intro={
            <>{messages.copy.seasonsLead}</>
          }
          stats={[
            { label: "Seasons", value: seasons.length },
            { label: "Games", value: gameCount },
            { label: "Jams", value: jamCount },
          ]}
        />

        <section className="sn-sec" aria-label="The seasons">
          <div className="wrap">
            <SeasonTabs
              locale={locale}
              seasons={views}
              nowLinks={{
                join: { href: `/${locale}/join/`, label: "Join page" },
                how: { href: `/${locale}/join/#how-season`, label: messages.copy.seasonsReadCycle },
              }}
            />
          </div>
        </section>

        <section className="sn-sec sn-next" aria-labelledby="sn-next-title">
          <div className="wrap">
            <div className="sn-next-grid">
              <div className="sn-next-card">
                <h2 id="sn-next-title">{messages.copy.seasonsJoinNext}</h2>
                <p>{messages.copy.seasonsJoinNextLead}</p>
                <a className="btn sm" href={`/${locale}/join/`}>
                  Join page <Arrow />
                </a>
              </div>
              <div className="sn-next-card">
                <h2>{messages.copy.seasonsHowTitle}</h2>
                <p>{messages.copy.seasonsHowLead}</p>
                <a className="btn sm s" href={`/${locale}/join/#how-season`}>{`${messages.copy.seasonsReadCycle} `}<Arrow />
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
