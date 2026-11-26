import type { Block } from "@/content/types";
import type { Messages } from "@/i18n";
import Blocks from "../Blocks";
import Arrow from "../../Arrow";
import ExtArrow from "../../ExtArrow";
import GameGallery from "../game/GameGallery";

/**
 * Renders an article from its blocks array. "text" is the article's own flowing text (heading and paragraphs, no card).
 * Other block types fall back to the shared renderer until they get their own article design.
 */
export default function ArticleBlocks({ blocks, m }: { blocks: Block[]; m: Messages }) {
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === "text") {
          return (
            <section className="ar-text" key={i}>
              {b.kicker && <p className="ar-sec-kicker">{b.kicker}</p>}
              <h2>{b.heading}</h2>
              {b.quote && <blockquote className="cp-quote">{b.quote}</blockquote>}
              {b.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {b.list && (
                <ul>
                  {b.list.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        }
        if (b.type === "facts") {
          return (
            <ul className="ar-facts" key={i} style={{ "--cols": b.facts.length % 3 === 0 && b.facts.length > 3 ? 3 : Math.min(b.facts.length, 4) } as React.CSSProperties}>
              {b.facts.map((f) => (
                <li className="glass" key={f.label}>
                  <span>{f.label}</span>
                  <b>{f.value}</b>
                  {f.sub && <small>{f.sub}</small>}
                </li>
              ))}
            </ul>
          );
        }
        if (b.type === "people") {
          return (
            <ul className="ar-people" key={i}>
              {b.people.map((x) => (
                <li className="glass" key={x.name}>
                  <i aria-hidden="true">{x.initials}</i>
                  <b>{x.name}</b>
                  <span>{x.role}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (b.type === "callout") {
          return (
            <aside className="ar-callout glass" key={i}>
              <h2>{b.heading}</h2>
              {b.paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </aside>
          );
        }
        if (b.type === "image") {
          return (
            <figure className="ar-image" key={i}>
              <img src={b.image.src} width={b.image.width} height={b.image.height} alt={b.image.alt} loading="lazy" />
              {b.image.caption && <figcaption>{b.image.caption}</figcaption>}
            </figure>
          );
        }
        if (b.type === "photos") {
          return (
            <div className="ar-photos" key={i}>
              <GameGallery video={b.video} images={b.images} m={m} credit={b.credit} />
            </div>
          );
        }
        if (b.type === "cta") {
          return (
            <section className="ar-cta glass" key={i}>
              {b.heading && <h2>{b.heading}</h2>}
              {b.text && <p>{b.text}</p>}
              <a className="btn" href={b.href} {...(b.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {b.label} {b.external ? <ExtArrow /> : <Arrow />}
              </a>
              {b.source && (
                <p className="ar-source">
                  {m.pages.source}:{" "}
                  <a href={b.source.href} target="_blank" rel="noopener noreferrer">
                    {b.source.label}
                  </a>
                </p>
              )}
            </section>
          );
        }
        return <Blocks blocks={[b]} key={i} />;
      })}
    </>
  );
}

/** Reading time in whole minutes, at about 200 words a minute. */
export function readingMinutes(blocks: Block[]): number {
  const words = blocks.reduce((n, b) => {
    if (b.type !== "text") return n;
    const text = [b.heading, b.quote ?? "", ...b.paragraphs, ...(b.list ?? [])].join(" ");
    return n + text.split(/\s+/).filter(Boolean).length;
  }, 0);
  return Math.max(1, Math.round(words / 200));
}
