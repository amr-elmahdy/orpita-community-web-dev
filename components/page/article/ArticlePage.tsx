import PageShell from "../../shared/PageShell";
import type { ArticleEntry, Block } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Icon from "../../shared/Icon";
import ArticleBlocks, { readingMinutes, sectionsOf } from "./ArticleBlocks";
import ArticleComments from "./ArticleComments";
import MoreArticles from "./MoreArticles";
import RevealMotion from "../../shared/RevealMotion";
import ArticlePanel from "./ArticlePanel";
import ScrollProgress from "../../shared/ScrollProgress";
import Button from "../../shared/Button";
import { TYPE_LABELS } from "@/content/news/rows";
import { games } from "@/content/games/entries";
import { pageUrl, SITE } from "@/lib/site";

export default function ArticlePage({ article, locale, messages }: { article: ArticleEntry; locale: Locale; messages: Messages }) {
  const t = article.text[locale];
  // Older articles still carry cta/source fields; show them as a cta block.
  const blocks: Block[] = t.blocks.some((b) => b.type === "cta") || !t.cta ? t.blocks : [...t.blocks, { type: "cta", ...t.cta, source: t.source }];
  /* The facts an article declares are held for a later design and are not rendered anywhere for now:
     the data stays in the content, the page leaves it out. */
  const body = blocks.filter((b) => b.type !== "facts");
  const sections = sectionsOf(body);
  const [y, m] = article.eventDate.split("-");
  const eventDate = new Date(Number(y), Number(m ?? 1) - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  /* The game that names this article as its story, when there is one. */
  const game = games.find((g) => g.articleSlug === article.slug) ?? null;
  const panelGame = game
    ? {
        title: game.title,
        href: pageUrl(locale, `games/${game.slug}/`),
        playUrl: game.playUrl,
        cover: game.banner,
        /* The site's own one-line brief for this game, from its game entry: nothing written here. */
        line: game.text[locale].card.brief,
      }
    : null;
  return (
    <>
      <PageShell locale={locale} messages={messages} path={`news/${article.slug}/`} mainClassName="cp cp-article ar" bgClassName="ar-bg" beforeNav={<ScrollProgress />}>
        <header className="ar-hero">
          <div className="ar-hero-media" aria-hidden="true">
            <img
              className="ar-hero-img"
              src={article.hero.src}
              width={article.hero.width}
              height={article.hero.height}
              alt=""
              style={article.heroFocus ? { objectPosition: article.heroFocus } : undefined}
            />
            <span className="ar-hero-glow" />
          </div>
          {/* The slot, not the button, is what the page hides on a phone: the button's own display
              rule would otherwise win over the page's. */}
          <div className="ar-back-slot">
            <Button variant="tertiarySmall" href={pageUrl(locale, "news/")} nextLink className="ar-back">
              <Icon strokeWidth={1.6}>
                <path d="M19 12H5" />
                <path d="m12 19-7-7 7-7" />
              </Icon>
              Back to News
            </Button>
          </div>
          <div className="ar-hero-body">
            <h1>{t.title}</h1>
            <ul className="ar-chips">
              <li>
                <Icon strokeWidth={1.5}>
                  <path d="M20.6 13.4 11 3.8a2 2 0 0 0-1.4-.6H4.6A1.6 1.6 0 0 0 3 4.8v5a2 2 0 0 0 .6 1.4l9.6 9.6a2 2 0 0 0 2.8 0l4.6-4.6a2 2 0 0 0 0-2.8Z" />
                  <circle cx="7.5" cy="7.5" r="1.2" />
                </Icon>
                {TYPE_LABELS[article.type]}
              </li>
              <li>
                <Icon strokeWidth={1.5}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </Icon>
                {readingMinutes(t.blocks)} min read
              </li>
              <li>
                <Icon strokeWidth={1.5}>
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M3 10h18" />
                </Icon>
                {eventDate}
              </li>
            </ul>
            <p className="ar-dek">{t.description}</p>
          </div>
        </header>
        <ArticlePanel
          sections={sections}
          shareUrl={`${SITE.origin}/${locale}/news/${article.slug}/`}
          game={panelGame}
        />
        <RevealMotion variant="article" />
        <article className="ar-body">
          <ArticleBlocks blocks={body} messages={messages} />
        </article>
        {panelGame && (
          <aside className="ar-endgame" aria-label={`Play ${panelGame.title}`}>
            <img src={panelGame.cover.src} width={panelGame.cover.width} height={panelGame.cover.height} alt="" loading="lazy" />
            <div className="ar-endgame-body">
              <p className="ar-endgame-kicker">The game in this story</p>
              <h2>{panelGame.title}</h2>
              <p>{panelGame.line}</p>
              <div className="ar-endgame-actions">
                <Button variant="small" href={panelGame.playUrl} external>
                  Play {panelGame.title}
                </Button>
                <Button variant="tertiarySmall" href={panelGame.href} nextLink>
                  View game page
                </Button>
              </div>
            </div>
          </aside>
        )}
        <ArticleComments slug={article.slug} />
        <MoreArticles current={article.slug} locale={locale} />
      </PageShell>
    </>
  );
}

