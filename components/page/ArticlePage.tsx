import type { ArticleEntry } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../Arrow";
import Footer from "../Footer";
import Blocks from "./Blocks";
import SubNav from "./SubNav";

export default function ArticlePage({ article, locale, m }: { article: ArticleEntry; locale: Locale; m: Messages }) {
  const t = article.text[locale];
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path={`news/${article.slug}/`} />
      <main id="main-content" className="cp cp-article">
        <header className="cp-hero">
          <img className="cp-hero-bg" src={article.hero.src} width={article.hero.width} height={article.hero.height} alt="" />
          <div className="cp-hero-body">
            <span className="mono">
              {m.pages.articleLabel} · {t.subtitle}
            </span>
            <h1>{t.title}</h1>
            
          </div>
        </header>
        <article className="wrap cp-body">
          <Blocks blocks={t.blocks} />
          <section className="cp-cta glass">
            <a className="btn" href={t.cta.href} {...(t.cta.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {t.cta.label} <Arrow />
            </a>
            {t.source && (
              <p className="cp-note">
                {m.pages.source}:{" "}
                <a href={t.source.href} target="_blank" rel="noopener noreferrer">
                  {t.source.label}
                </a>
              </p>
            )}
          </section>
        </article>
      </main>
      <Footer m={m} />
    </>
  );
}
