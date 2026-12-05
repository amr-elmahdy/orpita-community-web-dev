import type { ArticleEntry, Block } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";
import Footer from "../shared/Footer";
import ArticleBlocks, { readingMinutes } from "./article/ArticleBlocks";
import ArticleComments from "./article/ArticleComments";
import MoreArticles from "./article/MoreArticles";
import RevealMotion from "../shared/RevealMotion";
import ArticleRail from "./article/ArticleRail";
import ScrollProgress from "../shared/ScrollProgress";
import Nav from "@/components/shared/Nav";

export default function ArticlePage({ article, locale, messages }: { article: ArticleEntry; locale: Locale; messages: Messages }) {
  const t = article.text[locale];
  // Older articles still carry cta/source fields; show them as a cta block.
  const blocks: Block[] = t.blocks.some((b) => b.type === "cta") || !t.cta ? t.blocks : [...t.blocks, { type: "cta", ...t.cta, source: t.source }];
  // Dek: the first sentence of the article's own opening paragraph (nothing is written for it).
  const first = t.blocks.find((b) => b.type === "text" && b.paragraphs.length > 0);
  const para = first && first.type === "text" ? first.paragraphs[0] : "";
  const dek = para.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? para;
  const firstFacts = blocks.find((b) => b.type === "facts");
  const railFacts = firstFacts && firstFacts.type === "facts" ? firstFacts.facts.map((x) => ({ label: x.label, value: x.value })) : [];
  return (
    <>
      <div className="quiet-bg ar-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <ScrollProgress />
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content" className="cp cp-article ar">
        <header className={blocks[0]?.type === "facts" ? "ar-hero has-lead" : "ar-hero"}>
          <div className="ar-hero-media" aria-hidden="true">
            <img className="ar-hero-img" src={article.hero.src} width={article.hero.width} height={article.hero.height} alt="" />
            <span className="ar-hero-grid" />
            <span className="ar-hero-glow" />
          </div>
          <a className="ar-back" href={`/${locale}/#news`}>
            <Arrow /> All articles
          </a>
          <div className="ar-hero-body">
            <h1>{t.title}</h1>
            {dek && <p className="ar-dek">{dek}</p>}
            <ul className="ar-chips">
              <li>
                <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M8 2v4" />
                  <path d="M16 2v4" />
                  <rect width="18" height="18" x="3" y="4" rx="2" />
                  <path d="M3 10h18" />
                </svg>
                {t.subtitle}
              </li>
              <li>
                <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 6v6l4 2" />
                </svg>
                {readingMinutes(t.blocks)} min read
              </li>
              <li>
                <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24">
                  <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                  <path d="M14 2v4a2 2 0 0 0 2 2h4" />
                  <path d="M10 9H8" />
                  <path d="M16 13H8" />
                  <path d="M16 17H8" />
                </svg>
                {messages.pages.articleLabel}
              </li>
            </ul>
          </div>
        </header>
        <ArticleRail facts={railFacts} />
        <RevealMotion variant="article" />
        <article className="ar-body">
          <ArticleBlocks blocks={blocks} messages={messages} />
        </article>
        <ArticleComments slug={article.slug} />
        <MoreArticles current={article.slug} locale={locale} messages={messages} />
      </main>
      <Footer messages={messages} />
    </>
  );
}

