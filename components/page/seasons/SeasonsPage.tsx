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
import SeasonClose from "./SeasonClose";
import RevealMotion from "../../shared/RevealMotion";

/** Turn the season data into view models, pulling game, article and team details from their registries. */
const buildViews = (locale: Locale, messages: Messages): SeasonView[] => {
  const gamesBySlug = new Map<string, OverviewGame>(overviewGames(locale, messages).map((g) => [g.slug, g]));
  const news = newsRows(locale);
  const newsBySlug = new Map<string, NewsRow>(news.map((n) => [n.slug, n]));
  return seasons[locale].map((s) => ({
    number: s.number,
    label: locale === "ar" ? `سيزون ${s.number}` : `Season ${s.number}`,
    state: s.state,
    range: s.range,
    badge: s.badge,
    tagline: s.tagline,
    summary: s.summary,
    notes: s.notes,
    members: s.members,
    poster: s.poster,
    board: [...(s.board ?? team[locale]), ...(s.boardExtra ?? [])].map((b) => ({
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

const gameCount = new Set(seasons.en.flatMap((s) => s.games.map((g) => g.slug))).size;
const jamCount = new Set(seasons.en.flatMap((s) => s.jams.map((j) => j.name))).size;

const COPY: Record<
  Locale,
  { title: string; stats: [string, string, string, string]; aria: string; joinLabel: string }
> = {
  en: { title: "Seasons of Orpita", stats: ["Seasons", "Games", "Jams", "Members"], aria: "The seasons", joinLabel: "Join page" },
  ar: { title: "سيزونات Orpita", stats: ["سيزونات", "ألعاب", "جامز", "أعضاء"], aria: "السيزونات", joinLabel: "صفحة الانضمام" },
};

export default function SeasonsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const views = buildViews(locale, messages);
  const copy = COPY[locale];
  return (
    <>
      <PageShell locale={locale} messages={messages} path="seasons/" mainClassName="cp gm sn">
        <OverviewHero
          locale={locale}
          title={copy.title}
          introClassName="sn-lead"
          intro={
            <>{messages.copy.seasonsLead}</>
          }
          stats={[
            { label: copy.stats[0], value: seasons.en.length },
            { label: copy.stats[1], value: gameCount },
            { label: copy.stats[2], value: jamCount },
            { label: copy.stats[3], value: "70+" },
          ]}
        />

        <section className="sn-sec" aria-label={copy.aria}>
          <SeasonTabs locale={locale} seasons={views} />
        </section>

        <SeasonClose
          copy={{
            title: messages.copy.seasonsJoinNext,
            lead: messages.copy.seasonsJoinNextLead,
            howTitle: messages.copy.seasonsHowTitle,
            howLead: messages.copy.seasonsHowLead,
            join: { href: `/${locale}/join/`, label: copy.joinLabel },
            how: { href: `/${locale}/join/#how-season`, label: messages.copy.seasonsReadCycle },
          }}
        />
      </PageShell>
      <RevealMotion variant="seasons" />
    </>
  );
}
