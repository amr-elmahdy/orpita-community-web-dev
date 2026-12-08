import Arrow from "./Arrow";
import { KIND_LABELS, seasonLabel, type NewsRow } from "@/content/news/rows";

/** Copy a page authors for a card instead of the article's own title and summary. */
export interface NewsCardCopy {
  title: string;
  description: string;
  /** A game page's own image for the card, with the alt that describes it. */
  image?: { src: string; alt: string };
}

/**
 * The news card: the one the /news/ index renders, shared with the home news strip and the end of
 * the article and game pages. Markup moved here unchanged from NewsGrid's renderCard. A page that
 * writes its own copy passes it in `copy`; everything else about the card stays the article's.
 */
export default function NewsCard({ article, copy }: { article: NewsRow; copy?: NewsCardCopy }) {
  /* Article heroes carry no authored alt today, so the title stands in: an empty alt would hide the
     image from a screen reader and a crawler. A game page's own alt wins where it has one. */
  const imageAlt = copy?.image?.alt || article.image.alt || article.title;
  return (
    <article className="gm-card glass" data-card="news">
      <div className="gm-card-media">
        {copy?.image ? (
          <img src={copy.image.src} alt={copy.image.alt} loading="lazy" decoding="async" />
        ) : (
          <img src={article.image.src} width={article.image.width} height={article.image.height} alt={imageAlt} loading="lazy" decoding="async" />
        )}
        <ul className="gp-badges nw-chips">
          <li>{KIND_LABELS[article.kind]}</li>
          <li>{seasonLabel(article.season)}</li>
        </ul>
      </div>
      <div className="gm-card-body">
        <h3>{copy?.title ?? article.title}</h3>
        <p className="gm-card-sum">{copy?.description ?? article.description}</p>
        <div className="gm-card-actions">
          <a className="btn s sm" href={article.href} aria-label={`Read the article: ${copy?.title ?? article.title}`}>
            Read the article <Arrow />
          </a>
          <time className="nw-card-date" dateTime={new Date(article.time).toISOString().slice(0, 10)}>
            {article.dateLabel}
          </time>
        </div>
      </div>
    </article>
  );
}
