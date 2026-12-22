import type { Block } from "@/content/types";
import type { Messages } from "@/i18n";
import Blocks from "../blocks/Blocks";
import CtaBanner from "./CtaBanner";
import GameGallery from "../game/GameGallery";
import ArticleImage from "./ArticleImage";
import { Fragment, type ReactNode } from "react";
import type { Locale } from "@/i18n/config";

/** Minimal inline formatting for article prose: **bold** and [label](href). */
function inline(text: string, locale: Locale): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g).filter(Boolean);
  return parts.map((part, i) => {
    if (part.startsWith("**")) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link?.[1] && link[2]) {
      const external = link[2].startsWith("http");
      /* Content writes internal links with an /en/ prefix; keep the reader in their language. */
      const href = external ? link[2] : link[2].replace(/^\/(en|ar)\//, `/${locale}/`);
      return (
        <a key={i} href={href} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {link[1]}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/**
 * Renders an article from its blocks array. "text" is the article's own flowing text (heading and paragraphs, no card).
 * Other block types fall back to the shared renderer until they get their own article design.
 */
export default function ArticleBlocks({ blocks, messages, locale = "en" }: { blocks: Block[]; messages: Messages; locale?: Locale }) {
  let n = 0; // section counter for the numbered kickers
  return (
    <>
      {blocks.map((b, i) => {
        if (b.type === "text") {
          const num = b.heading ? ++n : 0;
          return (
            <section className={num ? "ar-text ar-sx" : "ar-text"} key={i}>
              {num > 0 && (
                <div className="ar-sec-head" id={`section-${num}`}>
                  <h2>{b.heading}</h2>
                </div>
              )}
              {b.quote && <blockquote className="cp-quote">{b.quote}</blockquote>}
              {b.paragraphs.map((p) => (
                <p key={p}>{inline(p, locale)}</p>
              ))}
              {b.list && (
                <ul>
                  {b.list.map((item) => (
                    <li key={item}>{inline(item, locale)}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        }
        if (b.type === "facts") {
          return (
            <ul className={i === 0 ? "ar-facts ar-facts-lead" : "ar-facts"} key={i} style={{ "--cols": b.facts.length % 3 === 0 && b.facts.length > 3 ? 3 : Math.min(b.facts.length, 4) } as React.CSSProperties}>
              {b.facts.map((f) => (
                <li key={f.label}>
                  <b>{f.value}</b>
                  <span>{f.label}</span>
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
                <li key={x.name}>
                  <b>{x.name}</b>
                  <span>{x.role}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (b.type === "quote") {
          return (
            <blockquote className="ar-pull" key={i}>
              <p>{b.text}</p>
            </blockquote>
          );
        }
        if (b.type === "steps") {
          const short = b.items.every((t) => t.length <= 28);
          return (
            <ol className={short ? "ar-steps ar-steps-short" : "ar-steps"} key={i}>
              {b.items.map((t, k) => (
                <li key={t}>
                  <i aria-hidden="true">{String(k + 1).padStart(2, "0")}</i>
                  <span>{t}</span>
                </li>
              ))}
            </ol>
          );
        }
        if (b.type === "callout") {
          return (
            <aside className="ar-callout glass" key={i}>
              <h2>{b.heading}</h2>
              {b.paragraphs.map((p) => (
                <p key={p}>{inline(p, locale)}</p>
              ))}
            </aside>
          );
        }
        if (b.type === "image") {
          const ratio = b.image.width / b.image.height;
          const shape = ratio >= 1.5 ? "wide" : ratio <= 0.9 ? "portrait" : ratio <= 1.15 ? "square" : "standard";
          return <ArticleImage key={i} image={b.image} shape={shape} locale={locale} />;
        }
        if (b.type === "photos") {
          return (
            <div className="ar-photos" key={i}>
              <GameGallery video={b.video} images={b.images} messages={messages} credit={b.credit} locale={locale} />
            </div>
          );
        }
        if (b.type === "cta") {
          return <CtaBanner key={i} heading={b.heading} text={b.text} label={b.label} href={b.href} external={b.external} source={b.source} sourceWord={messages.pages.source} />;
        }
        return <Blocks blocks={[b]} key={i} />;
      })}
    </>
  );
}

/** The article's sections, in the order the body renders them: the same numbering the body's headings
 *  take, so the contents list and the anchors can never drift apart. */
export function sectionsOf(blocks: Block[]): { id: string; text: string }[] {
  let n = 0;
  return blocks.flatMap((b) => (b.type === "text" && b.heading ? [{ id: `section-${++n}`, text: b.heading }] : []));
}

/** All text a reader sees in a block, so the reading time and the word count use the same words. */
function blockText(b: Block): string[] {
  switch (b.type) {
    case "text":
      return [b.kicker ?? "", b.heading, b.quote ?? "", ...b.paragraphs, ...(b.list ?? [])];
    case "facts":
      return b.facts.flatMap((f) => [f.label, f.value, f.sub ?? ""]);
    case "people":
      return b.people.flatMap((p) => [p.name, p.role]);
    case "quote":
      return []; // repeats a sentence already counted in the text
    case "steps":
      return b.items;
    case "callout":
      return [b.heading, ...b.paragraphs];
    case "image":
      return [b.image.caption ?? ""];
    case "photos":
      return [b.credit ?? "", ...b.images.map((x) => x.caption ?? "")];
    case "cta":
      return [b.heading ?? "", b.text ?? "", b.label];
    case "cards":
      return [b.heading, ...b.items.flatMap((x) => [x.title, x.text])];
    case "gallery":
      return [b.heading, ...b.images.map((x) => x.caption ?? "")];
    case "figures":
      return b.images.map((x) => x.caption ?? "");
    case "keys":
      return [b.heading, ...b.items.flatMap((x) => [x.key, x.action])];
    case "stats":
      return [b.heading, ...b.items.flatMap((x) => [x.value, x.label]), b.note ?? ""];
    case "quotes":
      return [b.heading, ...b.items.flatMap((x) => [x.text, x.who]), b.note ?? ""];
    case "team":
      return [b.heading, b.note ?? "", ...b.groups.flatMap((g) => [g.title, ...g.people.flatMap((p) => [p.name, p.role ?? ""])])];
  }
}

function wordCount(blocks: Block[]): number {
  return blocks.reduce((n, b) => n + blockText(b).join(" ").split(/\s+/).filter(Boolean).length, 0);
}

/** Reading time in whole minutes (rounded up), at about 200 words a minute, minimum 1. */
export function readingMinutes(blocks: Block[]): number {
  return Math.max(1, Math.ceil(wordCount(blocks) / 200));
}

