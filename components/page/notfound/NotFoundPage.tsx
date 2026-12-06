"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Arrow from "../../shared/Arrow";

const GLYPHS = "#%&@01<>/\\|";
const STARS = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2 + (i % 2) * 0.2;
  const r = 70 + (i % 3) * 22;
  return { dx: Math.round(Math.cos(a) * r), dy: Math.round(Math.sin(a) * r) };
});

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

// The glitch itself runs continuously in CSS. These time the stronger burst laid on top of it.
const BURST_MS = 2500; // 2.5s of the loud version, then back to normal strength
const BURST_GAP = 9000; // 9s between bursts, give or take the jitter below
const BURST_GAP_JITTER = 2000;

/**
 * "Lost signal" 404: a game level that failed to load. 4 [planet] 4 with a glitch that never stops: a low-amplitude
 * RGB split, jitter and scanline run continuously in CSS, and every few seconds this script adds .glitch for a short,
 * much stronger burst. RGB-split layers also follow the pointer, and the wrong address decodes below.
 * Bursts are skipped while the tab is hidden; reduced motion turns the whole effect off.
 */
export default function NotFoundPage() {
  const root = useRef<HTMLElement>(null);
  const [path, setPath] = useState<string | null>(null);
  const [reduced, setReduced] = useState(false);
  const [boom, setBoom] = useState(0);
  const decoded = useDecode(path, reduced);

  useEffect(() => {
    const p = decodeURI(location.pathname).slice(0, 48);
    setPath(p || "/");
    const r = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(r);
    if (r) return;
    const el = root.current!;
    let off: ReturnType<typeof setTimeout>;
    let next: ReturnType<typeof setTimeout>;
    const burst = (ms: number) => {
      el.classList.add("glitch");
      clearTimeout(off);
      off = setTimeout(() => el.classList.remove("glitch"), ms);
    };
    const schedule = () => {
      next = setTimeout(() => {
        if (!document.hidden) burst(BURST_MS);
        schedule();
      }, BURST_GAP + (Math.random() * 2 - 1) * BURST_GAP_JITTER);
    };
    burst(BURST_MS);
    schedule();
    (el as HTMLElement & { burst?: (ms: number) => void }).burst = burst;
    return () => {
      clearTimeout(off);
      clearTimeout(next);
    };
  }, []);

  // The RGB layers lean toward the pointer while it moves over the page.
  useEffect(() => {
    if (reduced) return;
    const el = root.current!;
    let raf = 0;
    let calm: ReturnType<typeof setTimeout>;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty("--px", String(((e.clientX / innerWidth) * 2 - 1).toFixed(3)));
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

  const reboot = () => {
    if (reduced) return;
    (root.current as (HTMLElement & { burst?: (ms: number) => void }) | null)?.burst?.(520);
    setBoom((b) => b + 1);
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
        <div className="nf-scan" aria-hidden="true" />
        <div className="nf-body">
          <h1 className="nf-code" aria-label="404">
            <span className="nf-d" data-t="4" aria-hidden="true">4</span>
            <button type="button" className="nf-planet" onClick={reboot} onMouseDown={(e) => e.preventDefault()} aria-label="Reboot the planet">
              <img src="/images/orpita.webp" width={686} height={669} alt="" />
              <img className="nf-p-a" src="/images/orpita.webp" width={686} height={669} alt="" aria-hidden="true" />
              <img className="nf-p-b" src="/images/orpita.webp" width={686} height={669} alt="" aria-hidden="true" />
              {boom > 0 && (
                <span className="nf-stars" key={boom} aria-hidden="true">
                  {STARS.map((s, i) => (
                    <i key={i} style={{ "--dx": `${s.dx}px`, "--dy": `${s.dy}px` } as React.CSSProperties} />
                  ))}
                </span>
              )}
            </button>
            <span className="nf-d" data-t="4" aria-hidden="true">4</span>
          </h1>
          <p className="nf-title">This level doesn&apos;t exist (yet).</p>
          <p className="nf-path" aria-live="off">
            <span>Signal lost at</span> <code dir="ltr">{decoded || "\u00a0"}</code>
          </p>
          <div className="nf-actions">
            <Link className="btn" href="/en/">
              Back to Orpita <Arrow />
            </Link>
            <Link className="btn s" href="/en/games/">
              Browse games <Arrow />
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
