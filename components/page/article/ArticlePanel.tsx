"use client";

import { useEffect, useRef, useState } from "react";
import { SocialMark } from "../../shared/SocialLinks";
import type { Locale } from "@/i18n/config";

const uiCopy = {
  en: { copyLink: "Copy link", whatsapp: "Share on WhatsApp", discord: "Copy link and open Discord", copied: "Link copied", tools: "Article tools", onThisPage: "On this page", share: "Share", play: (title: string) => `Play ${title}`, contents: "Contents", copiedShort: "Copied", playShort: "Play", articleContents: "Article contents", closeContents: "Close contents" },
  ar: { copyLink: "انسخ اللينك", whatsapp: "شارك على WhatsApp", discord: "انسخ اللينك وافتح Discord", copied: "اللينك اتنسخ", tools: "أدوات المقال", onThisPage: "في الصفحة دي", share: "شارك", play: (title: string) => `العب ${title}`, contents: "المحتويات", copiedShort: "اتنسخ", playShort: "العب", articleContents: "محتويات المقال", closeContents: "اقفل المحتويات" },
};

export type PanelGame = {
  title: string;
  href: string;
  playUrl: string;
  cover: { src: string; width: number; height: number };
  line: string;
  description: string;
};

type Props = {
  sections: { id: string; text: string }[];
  shareUrl: string;
  game: PanelGame | null;
  locale?: Locale;
};

const DISCORD_APP = "https://discord.com/app";

/**
 * The article rail. Three jobs only: orient the reader (contents),
 * let them act (share, play), and stay out of the way otherwise. On desktop it is a
 * slim sticky column with no internal scroll; below that it becomes a fixed bottom
 * bar whose Contents button opens the same list as a sheet, so the tools never
 * disappear on a phone.
 */
export default function ArticlePanel({ sections, shareUrl, game, locale = "en" }: Props) {
  const t = uiCopy[locale];
  const [active, setActive] = useState("");
  const [footerVisible, setFooterVisible] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const heads = sections.map((s) => document.getElementById(s.id)).filter((el): el is HTMLElement => !!el);
    let frame = 0;
    const update = () => {
      frame = 0;
      const cut = Math.round(innerHeight * 0.25);
      let cur = heads[0]?.id ?? "";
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

  const sheetRef = useRef<HTMLDivElement>(null);
  const contentsBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!sheetOpen) return;
    const contentsEl = contentsBtn.current;
    sheetRef.current?.querySelector<HTMLElement>(".ar-sheet-close")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheetOpen(false);
      if (e.key === "Tab") {
        const focusable = Array.from(sheetRef.current?.querySelectorAll<HTMLElement>("button,a[href]") ?? []).filter((el) => el.offsetParent !== null);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("keydown", onKey);
      contentsEl?.focus();
    };
  }, [sheetOpen]);

  /* The docked mobile bar steps aside once the footer arrives, so it never sits on top of it. */
  useEffect(() => {
    const footer = document.querySelector(".orp-footed");
    if (!footer) return;
    const io = new IntersectionObserver(([entry]) => setFooterVisible(!!entry?.isIntersecting), { rootMargin: "0px 0px -40px 0px" });
    io.observe(footer);
    return () => io.disconnect();
  }, []);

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

  const flashCopied = () => {
    setCopied(true);
    if (copyTimer.current) clearTimeout(copyTimer.current);
    copyTimer.current = setTimeout(() => setCopied(false), 2000);
  };

  const copy = async () => {
    if (await copyLink()) flashCopied();
  };

  const discord = async () => {
    if (await copyLink()) flashCopied();
    window.open(DISCORD_APP, "_blank", "noopener,noreferrer");
  };

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(shareUrl)}`;

  const toc = (
    <ol className="ar-toc">
      {sections.map((it, i) => (
        <li key={it.id}>
          <a
            href={`#${it.id}`}
            className={it.id === active ? "on" : undefined}
            aria-current={it.id === active ? "true" : undefined}
            onClick={() => setSheetOpen(false)}
          >
            <span className="ar-toc-n" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <span className="ar-toc-t">{it.text}</span>
          </a>
        </li>
      ))}
    </ol>
  );

  const shareRow = (
    <div className="ar-share-row">
      <button type="button" className="ar-share-btn" onClick={copy} aria-label={t.copyLink} title={t.copyLink}>
        <SocialMark name="Link" />
      </button>
      <a className="ar-share-btn" href={whatsapp} target="_blank" rel="noopener noreferrer" aria-label={t.whatsapp} title={t.whatsapp}>
        <SocialMark name="WhatsApp" />
      </a>
      <button type="button" className="ar-share-btn" onClick={discord} aria-label={t.discord} title={t.discord}>
        <SocialMark name="Discord" />
      </button>
      <span className={copied ? "ar-copied on" : "ar-copied"} role="status" aria-live="polite">
        {copied ? t.copied : ""}
      </span>
    </div>
  );

  return (
    <>
      <aside className="ar-panel" aria-label={t.tools}>
        <div className="ar-rail">
          {sections.length > 0 && (
            <div className="ar-rail-toc" role="navigation" aria-labelledby="ar-toc-head">
              <h2 className="ar-rail-head" id="ar-toc-head">
                {t.onThisPage}
              </h2>
              {toc}
            </div>
          )}
          <div className="ar-rail-share">
            <h2 className="ar-rail-head">{t.share}</h2>
            {shareRow}
          </div>
          {game && (
            <a className="ar-rail-play" href={game.playUrl} target="_blank" rel="noopener noreferrer">
              {t.play(game.title)}
              <span aria-hidden="true">{locale === "ar" ? "←" : "→"}</span>
            </a>
          )}
        </div>
      </aside>

      <div className={footerVisible ? "ar-mobilebar is-hidden" : "ar-mobilebar"} aria-hidden={footerVisible}>
        {sections.length > 0 && (
          <button type="button" ref={contentsBtn} className="ar-mobilebar-btn" onClick={() => setSheetOpen(true)} aria-haspopup="dialog">
            {t.contents}
          </button>
        )}
        <button type="button" className="ar-mobilebar-btn" onClick={copy}>
          {copied ? t.copiedShort : t.share}
        </button>
        {game && (
          <a className="ar-mobilebar-play" href={game.playUrl} target="_blank" rel="noopener noreferrer">
            {t.playShort}
          </a>
        )}
      </div>

      {sheetOpen && (
        <div className="ar-sheet-backdrop" onClick={() => setSheetOpen(false)}>
          <div ref={sheetRef} className="ar-sheet" role="dialog" aria-modal="true" aria-label={t.articleContents} onClick={(e) => e.stopPropagation()}>
            <div className="ar-sheet-top">
              <h2 className="ar-rail-head">{t.onThisPage}</h2>
              <button type="button" className="ar-sheet-close" onClick={() => setSheetOpen(false)} aria-label={t.closeContents}>
                ×
              </button>
            </div>
            {toc}
            <div className="ar-sheet-share">{shareRow}</div>
          </div>
        </div>
      )}
    </>
  );
}
