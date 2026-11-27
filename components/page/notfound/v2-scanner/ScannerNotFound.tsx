"use client";

import { useEffect, useRef, useState } from "react";
import Arrow from "../../../shared/Arrow";

const GLYPHS = "#%&@01<>/\\|";
type Burstable = HTMLElement & { burst?: (ms: number) => void };

/** Shows the wrong address as scrambled characters that settle into the real text. */
function useDecode(text: string | null, reduced: boolean) {
  const [out, setOut] = useState("");
  useEffect(() => {
    if (text === null) return;
    if (reduced) return setOut(text);
    let step = 0;
    const id = setInterval(() => {
      step++;
      const fixed = Math.floor((step / 26) * text.length);
      setOut(text.split("").map((c, i) => (i < fixed || c === "/" ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""));
      if (step >= 26) {
        clearInterval(id);
        setOut(text);
      }
    }, 38);
    return () => clearInterval(id);
  }, [text, reduced]);
  return out;
}

const Radar = () => (
  <svg className="nf-radar-svg" viewBox="0 0 100 100" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
    <defs>
      <linearGradient id="nf-wedge" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#a894ff" stopOpacity="0" />
        <stop offset="1" stopColor="#a894ff" stopOpacity="0.55" />
      </linearGradient>
    </defs>
    <circle cx="50" cy="50" r="46" />
    <circle cx="50" cy="50" r="31" opacity="0.7" />
    <circle cx="50" cy="50" r="16" opacity="0.5" />
    <path d="M50 2v96M2 50h96" opacity="0.45" />
    <g className="nf-sweep">
      <path d="M50 50 L50 4 A46 46 0 0 0 17.5 17.5 Z" fill="url(#nf-wedge)" stroke="none" />
      <path d="M50 50 V4" strokeWidth="2.4" />
    </g>
    <circle className="nf-ping" cx="69" cy="34" r="4" />
    <circle className="nf-blip" cx="69" cy="34" r="3.4" fill="#ff5cc8" stroke="none" />
  </svg>
);

/**
 * 404 "Signal scanner": 4 [radar] 4 in Orbitron, then a terminal card with the lost address and three real routes.
 * Glitch bursts only (on load, every few seconds, on tap), paused when the tab is hidden. No images, no game references.
 */
export default function NotFoundPage() {
  const root = useRef<HTMLElement>(null);
  const [path, setPath] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [shown, setShown] = useState(0);
  const [loc, setLoc] = useState("en");
  const decoded = useDecode(path, reduced);
  const ROUTES = [
    { href: `/${loc}/`, label: "Home" },
    { href: `/${loc}/news/`, label: "News" },
    { href: `/${loc}/#story`, label: "Our story" },
    { href: `/${loc}/#join`, label: "Join" },
  ];

  useEffect(() => {
    const raw = decodeURI(location.pathname);
    // The /404 page itself is not a "lost" address.
    setPath(/^\/404(\/|\.html)?$/.test(raw) ? "/404" : raw.slice(0, 48) || "/");
    setLoc(/^\/ar(\/|$)/i.test(location.pathname) ? "ar" : "en");
    const r = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(r);
    if (r) return setShown(99);
    const el = root.current as Burstable;
    let off: ReturnType<typeof setTimeout>;
    let next: ReturnType<typeof setTimeout>;
    const burst = (ms: number) => {
      el.classList.remove("glitch");
      void el.offsetWidth;
      el.classList.add("glitch");
      clearTimeout(off);
      off = setTimeout(() => el.classList.remove("glitch"), ms);
    };
    const idle = () => {
      next = setTimeout(() => {
        if (!document.hidden) burst(450);
        idle();
      }, 4000 + Math.random() * 2000);
    };
    burst(1100);
    idle();
    el.burst = burst;
    // The terminal lines appear one after another, once.
    const lines = [900, 1250, 1500, 1750, 2000, 2250].map((t, i) => setTimeout(() => setShown(i + 1), t));
    return () => {
      clearTimeout(off);
      clearTimeout(next);
      lines.forEach(clearTimeout);
    };
  }, []);

  // The RGB layers and the grid lean toward the pointer while it moves.
  useEffect(() => {
    if (reduced) return;
    const el = root.current!;
    let raf = 0;
    let calm: ReturnType<typeof setTimeout>;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", ((e.clientX / innerWidth) * 2 - 1).toFixed(3));
        el.style.setProperty("--py", ((e.clientY / innerHeight) * 2 - 1).toFixed(3));
        el.classList.add("split");
      });
      clearTimeout(calm);
      calm = setTimeout(() => el.classList.remove("split"), 450);
    };
    addEventListener("pointermove", move, { passive: true });
    return () => {
      removeEventListener("pointermove", move);
      cancelAnimationFrame(raf);
      clearTimeout(calm);
    };
  }, [reduced]);

  const ping = () => {
    if (reduced) return;
    (root.current as Burstable | null)?.burst?.(700);
  };

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <main id="main-content" className="nf" ref={root}>
        <div className="nf-grid" aria-hidden="true" />
        <div className="nf-scan" aria-hidden="true" />
        <div className="nf-body">
          <h1 className="nf-code" aria-label="404">
            <span className="nf-d" data-t="4" aria-hidden="true">4</span>
            <button type="button" className="nf-radar" onClick={ping} onMouseDown={(e) => e.preventDefault()} aria-label="Send a ping">
              <Radar />
            </button>
            <span className="nf-d" data-t="4" aria-hidden="true">4</span>
          </h1>
          <p className="nf-title">This page doesn&apos;t exist (yet).</p>
          <div className="nf-term glass" role="group" aria-label="Where to go next">
            <p className={`nf-line${shown >= 1 ? " on" : ""}`}>
              <span className="nf-prompt">&gt;</span> signal lost at <code dir="ltr">{decoded || "\u00a0"}</code>
            </p>
            <p className={`nf-line nf-dim${shown >= 2 ? " on" : ""}`}>
              <span className="nf-prompt">&gt;</span> nearest signals:
            </p>
            {ROUTES.map((r, i) => (
              <a key={r.href} className={`nf-route${shown >= i + 3 ? " on" : ""}`} href={r.href}>
                <span className="nf-prompt">&gt;</span>
                <code dir="ltr">{r.href}</code>
                <span className="nf-label">{r.label}</span>
              </a>
            ))}
          </div>
          <div className="nf-actions">
            <a className="btn" href={`/${loc}/`}>
              Back to Orpita <Arrow />
            </a>
          </div>
        </div>
      </main>
    </>
  );
}
