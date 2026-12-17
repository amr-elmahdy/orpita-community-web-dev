"use client";

import { useEffect, useState } from "react";
import { SocialMark } from "../../shared/SocialLinks";
import Button from "../../shared/Button";

export type PanelEntity = { title: string; meta: string; image: string; href: string };

/** The game an article is about, as the panel's first card: its own cover, name, one line and the
 *  play action. Its link is the site's own game page, its play link is the address the site already
 *  uses for that game. */
export type PanelGame = {
  title: string;
  href: string;
  playUrl: string;
  cover: { src: string; width: number; height: number };
  line: string;
};

type Props = {
  title: string;
  typeLabel: string;
  minutes: number;
  date: string;
  /** The article's own banner, the same file the hero shows. */
  banner: { src: string; width: number; height: number };
  /** The season the article belongs to, when the content names one. */
  partOf: { number: number; range: string; href: string } | null;
  /** The game, article or page this piece is about, when the content has one. */
  entities: PanelEntity[];
  /** The label over the entity group: what those cards are. */
  entityLabel: string;
  /** The article's sections, in order, from the same list the body numbers its headings by. */
  sections: { id: string; text: string }[];
  /** The article's own address, for the share actions. */
  shareUrl: string;
  /** The game this article is about. When there is none the card falls back to the article itself. */
  game: PanelGame | null;
};

/* Discord publishes no share intent, so the honest action is copy then open: the reader gets the
   address on the clipboard and Discord in front of them, where a pasted link unfurls into a card.
   The web app is what opens, not discord://, because a protocol handler that is not installed
   fails silently and the click would look broken. */
const DISCORD_APP = "https://discord.com/app";

/**
 * The article's right column: one themed panel holding the piece's own metadata, its contents, the
 * entity it is about and the ways to share it. The whole panel is what sticks, as a single unit, so
 * nothing inside it appears or disappears while the reader scrolls. It scrolls inside itself when
 * it is taller than the viewport, and it is the only thing that scrolls: the contents list has no
 * cap of its own.
 */
export default function ArticlePanel({ title, typeLabel, minutes, date, banner, partOf, entities, entityLabel, sections, shareUrl, game }: Props) {
  const [active, setActive] = useState("");
  /* Which action just copied the link, so the button that was pressed is the one that says so. */
  const [copied, setCopied] = useState<"" | "copy" | "discord">("");
  /* Whether the panel has been scrolled at all: the top edge only fades once something is leaving
     through it, so at rest the card's banner sits flush against the panel's top with no veil. */
  const [scrolled, setScrolled] = useState(false);

  /* Only the current section is tracked here; the list itself comes from the page, so it is in the
     HTML before any script runs. */
  useEffect(() => {
    const heads = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    if (heads.length === 0) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      let cur = heads[0]?.id ?? "";
      /* The reader's eye sits in the top quarter of the viewport, so the section that counts is the
         last heading above that line, not the last one above the very top edge. */
      const cut = Math.round(innerHeight * 0.25);
      for (const h of heads) if (h.getBoundingClientRect().top <= cut) cur = h.id;
      setActive(cur);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    return () => {
      removeEventListener("scroll", queue);
      removeEventListener("resize", queue);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [sections]);

  /* One copy path for all three actions: the clipboard needs a secure context and a gesture, and the
     press is the gesture, so this only falls back on a browser that refuses the write. */
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      return true;
    } catch {
      const box = document.createElement("textarea");
      box.value = shareUrl;
      box.setAttribute("readonly", "");
      box.style.position = "fixed";
      box.style.opacity = "0";
      document.body.append(box);
      box.select();
      let ok = false;
      try {
        ok = document.execCommand("copy");
      } catch {
        ok = false;
      }
      box.remove();
      return ok;
    }
  };

  const flash = (which: "copy" | "discord") => {
    setCopied(which);
    setTimeout(() => setCopied(""), 2000);
  };

  const copy = async () => {
    if (await copyLink()) flash("copy");
  };

  const discord = async () => {
    const ok = await copyLink();
    if (ok) flash("discord");
    window.open(DISCORD_APP, "_blank", "noopener,noreferrer");
  };

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(shareUrl)}`;

  return (
    <aside className="ar-panel" aria-label="Article details">
      <div className="ar-panel-inner">
        <span className="ar-panel-glow" aria-hidden="true" />
        <div
          className={scrolled ? "ar-panel-scroll is-scrolled" : "ar-panel-scroll"}
          onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 4)}
        >
        {game ? (
          <div className="ar-panel-group ar-panel-game">
            <img className="ar-game-cover" src={game.cover.src} width={game.cover.width} height={game.cover.height} alt="" />
            <div className="ar-game-body">
              <a className="ar-game-title" href={game.href}>
                {game.title}
              </a>
              <p className="ar-game-line">{game.line}</p>
              <Button variant="small" href={game.playUrl} external className="ar-game-play">
                Play {game.title}
              </Button>
            </div>
          </div>
        ) : (
          <div className="ar-panel-group ar-panel-article">
            <img className="ar-panel-banner" src={banner.src} width={banner.width} height={banner.height} alt="" />
            <div className="ar-panel-titleblock">
              <p className="ar-panel-title">{title}</p>
              <ul className="ar-panel-chips">
                <li>{typeLabel}</li>
                <li>{minutes} min read</li>
                <li>{date}</li>
              </ul>
            </div>
            {partOf && (
              <div className="ar-panel-foot">
                <a className="ar-panel-season" href={partOf.href}>
                  Season {partOf.number}
                </a>
                <span className="ar-panel-range">{partOf.range}</span>
              </div>
            )}
          </div>
        )}
        <div className="ar-panel-pinned">
        {sections.length > 0 && (
          <div className="ar-panel-group ar-panel-toc" role="navigation" aria-labelledby="ar-toc-head">
            <h3 className="ar-panel-head" id="ar-toc-head">
              On this page
            </h3>
            <ol className="ar-toc">
              {sections.map((it, i) => (
                <li key={it.id}>
                  <a href={`#${it.id}`} className={it.id === active ? "on" : undefined} aria-current={it.id === active ? "true" : undefined}>
                    <span className="ar-toc-n" aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="ar-toc-t">{it.text}</span>
                  </a>
                </li>
              ))}
            </ol>
          </div>
        )}
        </div>
        {entities.length > 0 && (
          <div className="ar-panel-group ar-panel-entities">
            <h3 className="ar-panel-head">{entityLabel}</h3>
            {entities.map((e) => (
              <a className="ar-entity" key={e.href} href={e.href}>
                <span className="ar-entity-thumb">
                  <img src={e.image} alt="" width={60} height={60} loading="lazy" />
                </span>
                <span className="ar-entity-text">
                  <b>{e.title}</b>
                  <small>{e.meta}</small>
                </span>
              </a>
            ))}
          </div>
        )}
        <div className="ar-panel-share">
          <h3 className="ar-panel-head">Share this article</h3>
          <div className="ar-share-row">
            <button type="button" className="ar-share-btn ar-share-main" onClick={copy} aria-label="Copy link" title="Copy link">
              <SocialMark name="Link" />
            </button>
            <a className="ar-share-btn" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" title="Share on WhatsApp">
              <SocialMark name="WhatsApp" />
            </a>
            <button type="button" className="ar-share-btn" onClick={discord} aria-label="Copy link and open Discord" title="Copy link and open Discord">
              <SocialMark name="Discord" />
            </button>
          </div>
        </div>
        </div>
      </div>
    </aside>
  );
}
