import PageShell from "../../shared/PageShell";
import OverviewHero from "../../shared/OverviewHero";
import OverviewSection from "../../shared/OverviewSection";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import RevealMotion from "../../shared/RevealMotion";
import NewsGrid from "./NewsGrid";
import NewsFeatured from "./NewsFeatured";
import { FEATURED_NEWS, newsRows, shortDate } from "@/content/news/rows";

const copy = {
  en: {
    title: "News",
    intro: "Events, game news and devlogs from Orpita.",
    articles: "Articles",
    events: "Events",
    latest: "Latest",
    featured: "Featured articles",
    read: "Read the article",
    published: "Published",
    type: "Type",
    season: "Season",
    prev: "Previous article",
    next: "Next article",
    seasons: "Seasons",
    seasonsText:
      "News tells you what happened. Seasons show what each one added up to: the games, the jams, the partnerships and the articles that came out of it.",
    browseSeasons: "Browse the seasons",
    all: "All news",
  },
  ar: {
    title: "الأخبار",
    intro: "فعاليات وأخبار ألعاب ويوميات تطوير من Orpita.",
    articles: "مقالات",
    events: "فعاليات",
    latest: "آخر حاجة",
    featured: "مقالات مميزة",
    read: "اقرا المقال",
    published: "اتنشر",
    type: "النوع",
    season: "السيزون",
    prev: "المقال اللي قبل",
    next: "المقال اللي بعد",
    seasons: "السيزونات",
    seasonsText:
      "الأخبار بتقولك اللي حصل. السيزونات بتوريك كل سيزون وصل لإيه: الألعاب والجامز والشراكات والمقالات اللي طلعت منه.",
    browseSeasons: "اتصفح السيزونات",
    all: "كل الأخبار",
  },
};

/** News index: header with numbers, featured articles, then all news with filters. */
export default function NewsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const all = newsRows(locale);
  const featured = FEATURED_NEWS.map((slug) => all.find((article) => article.slug === slug)!).filter(Boolean);
  const events = all.filter((article) => article.type === "event").length;
  const latestTime = Math.max(...all.map((article) => article.time));
  const latest = locale === "ar" ? new Date(latestTime).toLocaleDateString("ar-EG-u-nu-latn", { month: "short", year: "numeric", timeZone: "UTC" }) : shortDate(latestTime);
  const t = copy[locale];
  return (
    <PageShell locale={locale} messages={messages} path="news/" mainClassName="cp gm nw">
      <OverviewHero
        locale={locale}
        title={t.title}
        intro={t.intro}
        stats={[
          { label: t.articles, value: all.length },
          { label: t.events, value: events },
          { label: t.latest, value: latest, valueClassName: "nw-stat-date" },
        ]}
      />

      <OverviewSection className="gm-sec-feat" label={t.featured}>
        <NewsFeatured
          items={featured}
          locale={locale}
          labels={{ read: t.read, published: t.published, type: t.type, season: t.season, dots: t.featured, prev: t.prev, next: t.next }}
        />
      </OverviewSection>

      <OverviewSection labelledBy="nw-all-title">
        <aside className="nw-seasons" aria-label={t.seasons}>
          <p>{t.seasonsText}</p>
          <Button variant="small" href={`/${locale}/seasons/`}>
            {t.browseSeasons} <Arrow />
          </Button>
        </aside>
        <h2 id="nw-all-title">{t.all}</h2>
        <NewsGrid items={all} locale={locale} />
      </OverviewSection>
      <RevealMotion variant="games" />
    </PageShell>
  );
}
