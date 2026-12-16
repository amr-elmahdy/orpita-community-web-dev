import type { ArticleEntry, Block } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { KIND_LABELS } from "@/content/news/rows";
import { readingMinutes } from "@/components/page/article/ArticleBlocks";
import NewsCard from "@/components/shared/NewsCard";
import { newsRows } from "@/content/news/rows";

/**
 * The article design mockup. Real content, the site's own tokens and type scale, and one layout
 * file (styles/pages/mockup/_article.scss). No client JavaScript: the contents list is a plain set
 * of anchors and nothing on the page depends on a script to be readable.
 *
 * The desktop margin holds a spine that is in its own grid column for the whole page, so it is
 * always there and can never sit on top of the text, the comment bar or the related articles.
 */
export default function MockArticle({ article, locale }: { article: ArticleEntry; locale: Locale }) {
  const t = article.text[locale];
  const blocks = t.blocks;
  const sections = blocks
    .map((b, i) => (b.type === "text" && b.heading ? { id: `mk-s-${i}`, heading: b.heading } : null))
    .filter((s): s is { id: string; heading: string } => s !== null);
  const related = newsRows(locale).filter((row) => row.slug !== article.slug).slice(0, 4);
  const [year, month] = article.published.split("-");
  const date = new Date(Number(year), Number(month ?? 1) - 1, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="mk">
      <div className="mk-grid">
        <aside className="mk-spine" aria-label="About this article">
          <p className="mk-spine-label">In this piece</p>
          <ol className="mk-toc">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.heading}</a>
              </li>
            ))}
          </ol>
          <dl className="mk-facts">
            <div>
              <dt>Written by</dt>
              <dd>Orpita Community</dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{date}</dd>
            </div>
            <div>
              <dt>Reading time</dt>
              <dd>{readingMinutes(blocks)} min</dd>
            </div>
            <div>
              <dt>Kind</dt>
              <dd>{KIND_LABELS[article.kind]}</dd>
            </div>
          </dl>
        </aside>

        <main className="mk-main">
          <header className="mk-head">
            <p className="mk-kicker">{KIND_LABELS[article.kind]}</p>
            <h1 className="mk-title">{t.title}</h1>
            <p className="mk-standfirst">{t.description || t.subtitle}</p>
            <p className="mk-meta">
              <span>Orpita Community</span>
              <span>{date}</span>
              <span>{readingMinutes(blocks)} min read</span>
            </p>
          </header>

          <div className="mk-body">
            {blocks.map((b, i) => (
              <MockBlock key={i} block={b} id={`mk-s-${i}`} />
            ))}
          </div>

          <section className="mk-comments" aria-labelledby="mk-comments-title">
            <div>
              <h2 id="mk-comments-title">Join the conversation</h2>
              <p>Comments are open on this piece. Be the first to leave one, or read what other makers said.</p>
            </div>
            <a className="mk-button" href={`/${locale}/news/${article.slug}/`}>
              Leave a comment
            </a>
          </section>

          <section className="mk-related" aria-labelledby="mk-related-title">
            <h2 id="mk-related-title">More articles</h2>
            <ul>
              {related.map((row) => (
                <li key={row.slug}>
                  <NewsCard article={row} />
                </li>
              ))}
            </ul>
          </section>
        </main>
      </div>
    </div>
  );
}

function MockBlock({ block, id }: { block: Block; id: string }) {
  if (block.type === "text") {
    return (
      <section className="mk-text" id={block.heading ? id : undefined}>
        {block.heading && <h2>{block.heading}</h2>}
        {block.quote && <blockquote className="mk-pull">{block.quote}</blockquote>}
        {block.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
        {block.list && (
          <ul className="mk-list">
            {block.list.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        )}
      </section>
    );
  }
  if (block.type === "image") {
    return (
      <figure className="mk-figure">
        <img src={block.image.src} width={block.image.width} height={block.image.height} alt={block.image.alt} loading="lazy" />
        {block.image.caption && <figcaption>{block.image.caption}</figcaption>}
      </figure>
    );
  }
  if (block.type === "facts") {
    return (
      <dl className="mk-facts mk-facts-inline">
        {block.facts.map((f) => (
          <div key={f.label}>
            <dt>{f.label}</dt>
            <dd>{f.value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  if (block.type === "people") {
    return (
      <ul className="mk-people">
        {block.people.map((p) => (
          <li key={p.name}>
            <b>{p.name}</b>
            <span>{p.role}</span>
          </li>
        ))}
      </ul>
    );
  }
  if (block.type === "quote") {
    return <blockquote className="mk-pull">{block.text}</blockquote>;
  }
  if (block.type === "steps") {
    return (
      <ol className="mk-steps">
        {block.items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    );
  }
  if (block.type === "callout") {
    return (
      <aside className="mk-callout">
        <h2>{block.heading}</h2>
        {block.paragraphs.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </aside>
    );
  }
  /* Photos, cards, galleries and the call to action are not part of this mockup: the live page
     keeps them, and inventing a treatment for them here would be design work nobody asked for. */
  return null;
}
