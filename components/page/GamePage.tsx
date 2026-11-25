import type { GameEntry } from "@/content/types";
import { pageUrl } from "@/lib/site";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../Arrow";
import Footer from "../Footer";
import Blocks from "./Blocks";
import SubNav from "./SubNav";

export default function GamePage({ game, locale, m }: { game: GameEntry; locale: Locale; m: Messages }) {
  const t = game.text[locale];
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path={`games/${game.slug}/`} />
      <main id="main-content" className="cp">
        <header className="cp-hero">
          <img className="cp-hero-bg" src={game.cover.src} width={game.cover.width} height={game.cover.height} alt="" />
          <div className="cp-hero-body">
            <img className="cp-icon" src={game.icon} width={84} height={84} alt="" />
            <span className="mono">{t.kicker}</span>
            <h1>{game.title}</h1>
            <p className="cp-tagline">{t.tagline}</p>
            <a className="btn" href={game.playUrl}>
              {m.pages.playOnItch} <Arrow />
            </a>
          </div>
        </header>
        <div className="wrap cp-body">
          <dl className="cp-facts glass" aria-label={m.pages.facts}>
            {t.facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <Blocks blocks={t.blocks} />
          {game.articleSlug && (
            <a className="cp-related glass" href={pageUrl(locale, `news/${game.articleSlug}/`)}>
              <img src={game.icon} width={160} height={160} alt="" loading="lazy" />
              <span>
                <span className="mono">{m.pages.relatedArticle}</span>
                <strong>{m.pages.relatedArticleText}</strong>
                <span className="btn sm">
                  {m.pages.readArticle} <Arrow />
                </span>
              </span>
            </a>
          )}
        </div>
      </main>
      <Footer m={m} />
    </>
  );
}
