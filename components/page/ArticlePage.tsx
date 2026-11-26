import type { ArticleEntry, Block } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../Arrow";
import Footer from "../Footer";
import ArticleBlocks, { readingMinutes } from "./article/ArticleBlocks";
import ArticleComments from "./article/ArticleComments";
import MoreArticles from "./article/MoreArticles";
import SubNav from "./SubNav";

export default function ArticlePage({ article, locale, m }: { article: ArticleEntry; locale: Locale; m: Messages }) {
  const t = article.text[locale];
  // Older (Arabic) text still carries cta/source fields; show them as a cta block.
  const blocks: Block[] = t.blocks.some((b) => b.type === "cta") || !t.cta ? t.blocks : [...t.blocks, { type: "cta", ...t.cta, source: t.source }];
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path={`news/${article.slug}/`} />
      <main id="main-content" className="cp cp-article ar">
        <header className="ar-hero">
          <img className="ar-hero-img" src={article.hero.src} width={article.hero.width} height={article.hero.height} alt="" />
          <div className="ar-hero-body">
            <a className="ar-back" href={`/${locale}/#news`}>
              <Arrow /> All articles
            </a>
            <p className="ar-kicker">
              {m.pages.articleLabel} · {t.subtitle} · {readingMinutes(t.blocks)} min read
            </p>
            <h1>{t.title}</h1>
          </div>
        </header>
        <article className="ar-body">
          <ArticleBlocks blocks={blocks} m={m} />
        </article>
        <ArticleComments slug={article.slug} />
        <MoreArticles current={article.slug} locale={locale} m={m} />
      </main>
      <Footer m={m} />
    </>
  );
}
