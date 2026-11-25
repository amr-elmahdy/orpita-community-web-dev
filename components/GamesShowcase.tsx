"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import type { Game } from "@/data/games";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { prefersReducedMotion } from "@/lib/motion";
import Arrow from "./Arrow";
import GameDetails from "./GameDetails";

const GAME_DURATION = 6500;

interface MetricsFile {
  schema: number;
  games: {
    id: number;
    playCount?: number;
    rating?: { value: number; count: number };
  }[];
}

/** Auto-advancing games showcase. Every card and the first dossier are in the server HTML. */
export default function GamesShowcase({
  games: initialGames,
  t,
  allGamesHref,
}: {
  games: Game[];
  t: Messages["games"];
  allGamesHref: string;
}) {
  const [list, setList] = useState<Game[]>(initialGames);
  const [cur, setCur] = useState(0);
  const [userPaused, setUserPaused] = useState(false);

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Clock state lives in refs so the animation loop never re-renders the page.
  const clock = useRef({
    cur: 0,
    remaining: GAME_DURATION,
    lastTick: 0,
    visible: false,
    hovered: false,
    focused: false,
    paused: false,
  });

  const show = useCallback((i: number) => {
    const c = clock.current;
    c.cur = i;
    c.remaining = GAME_DURATION;
    c.lastTick = 0;
    setCur(i);
  }, []);

  const setPaused = useCallback((value: boolean) => {
    clock.current.paused = value;
    clock.current.lastTick = 0;
    setUserPaused(value);
  }, []);

  // Reduced motion starts paused and follows the preference.
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    if (prefersReducedMotion()) setPaused(true);
    const onChange = () => setPaused(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [setPaused]);

  // Refresh aggregate metrics when the verified file is available. Embedded values remain the fallback.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch("/game-metrics.json", { cache: "no-cache" });
        if (!r.ok) return;
        const data = (await r.json()) as MetricsFile;
        if (data.schema !== 1 || !Array.isArray(data.games)) return;
        if (cancelled) return;
        setList((prev) =>
          prev.map((g) => {
            const m = data.games.find((x) => x.id === g.gameId);
            if (!m) return g;
            const next = { ...g };
            if (Number.isInteger(m.playCount) && (m.playCount as number) >= 0)
              next.playCount = m.playCount as number;
            const rt = m.rating;
            if (
              rt &&
              Number.isFinite(rt.value) &&
              rt.value >= 1 &&
              rt.value <= 5 &&
              Number.isInteger(rt.count) &&
              rt.count > 0
            ) {
              next.rating = rt;
            }
            return next;
          }),
        );
      } catch {
        /* Embedded last-good values remain available. */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Size the dossier to the stage + thumbnails on desktop.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const size = () => {
      const stage = stageRef.current;
      const thumbs = thumbsRef.current;
      const details = detailsRef.current;
      if (!stage || !thumbs || !details || innerWidth < 900) return;
      const h =
        thumbs.getBoundingClientRect().bottom -
        stage.getBoundingClientRect().top;
      details.style.setProperty("--game-panel-height", h + "px");
    };
    const ro = new ResizeObserver(size);
    ro.observe(section);
    document.fonts.ready.then(size);
    addEventListener("resize", size);
    return () => {
      ro.disconnect();
      removeEventListener("resize", size);
    };
  }, []);

  // Auto-advance clock with per-thumbnail progress.
  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;
    const c = clock.current;
    let raf = 0;
    const progress = () => {
      const elapsed = 1 - c.remaining / GAME_DURATION;
      thumbRefs.current.forEach((t, k) =>
        t?.style.setProperty(
          "--game-progress",
          String(k === c.cur ? elapsed : 0),
        ),
      );
    };
    const tick = (t: number) => {
      const running =
        !c.paused && c.visible && !c.hovered && !c.focused && !document.hidden;
      if (running && c.lastTick) {
        c.remaining = Math.max(0, c.remaining - (t - c.lastTick));
        if (c.remaining === 0) show((c.cur + 1) % initialGames.length);
      }
      c.lastTick = running ? t : 0;
      progress();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(
      ([e]) => {
        c.visible = e.isIntersecting;
        c.lastTick = 0;
      },
      { threshold: 0.25 },
    );
    io.observe(stage);

    const reset = () => (c.lastTick = 0);
    const onEnter = () => {
      c.hovered = true;
      reset();
    };
    const onLeave = () => {
      c.hovered = false;
      reset();
    };
    const onFocusIn = () => {
      c.focused = true;
      setPaused(true);
    };
    const onFocusOut = () =>
      queueMicrotask(() => {
        c.focused = section.contains(document.activeElement);
        reset();
      });
    section.addEventListener("pointerenter", onEnter);
    section.addEventListener("pointerleave", onLeave);
    section.addEventListener("focusin", onFocusIn);
    section.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", reset);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      section.removeEventListener("pointerenter", onEnter);
      section.removeEventListener("pointerleave", onLeave);
      section.removeEventListener("focusin", onFocusIn);
      section.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [show, setPaused, initialGames.length]);

  const onThumbKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = list.length;
    let next = i;
    // Thumbnails run right to left in Arabic, so the arrow keys swap.
    const rtl = document.documentElement.dir === "rtl";
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = (i + 1) % n;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = (i + n - 1) % n;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = n - 1;
    else return;
    e.preventDefault();
    show(next);
    thumbRefs.current[next]?.focus();
  };

  return (
    <section id="games">
      <div className="wrap">
        <div className="work-heading games-heading">
          <h2 className="section-title">{t.title}</h2>
          <p>{t.text}</p>
        </div>
        <div className="gs" id="gs" ref={sectionRef}>
          <div
            className="amb"
            id="amb"
            style={{ backgroundImage: `url(${list[cur].image})` }}
          />
          <div>
            <div className="gstage" id="gstage" ref={stageRef}>
              {list.map((g, i) => (
                <div
                  className={i === cur ? "slide on" : "slide"}
                  inert={i !== cur}
                  key={g.slug}
                >
                  <img src={g.image} alt={fill(t.coverAlt, { title: g.title })} />
                  <div className="info">
                    <h3>{g.title}</h3>
                    <p>{g.brief}</p>
                    <div className="game-actions">
                      <a className="btn sm" href={g.url}>
                        {t.visit} <Arrow />
                      </a>
                      {g.story && (
                        <a className="btn sm s" href={g.story}>
                          {t.story} <Arrow />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="gthumbs" id="gth" ref={thumbsRef}>
              {list.map((g, i) => (
                <button
                  className={i === cur ? "gt on" : "gt"}
                  aria-label={fill(t.show, { title: g.title })}
                  aria-pressed={i === cur}
                  key={g.slug}
                  ref={(el) => {
                    thumbRefs.current[i] = el;
                  }}
                  onClick={() => show(i)}
                  onKeyDown={(e) => onThumbKey(e, i)}
                >
                  <img src={g.image} alt="" />
                  <svg className="thumb-progress" aria-hidden="true">
                    <rect pathLength={100} />
                  </svg>
                </button>
              ))}
            </div>
            <button
              id="pause"
              type="button"
              aria-pressed={userPaused}
              style={PAUSE_STYLE}
              onClick={() => setPaused(!userPaused)}
            >
              {userPaused ? t.resume : t.pause}
            </button>
          </div>
          <aside
            aria-label={t.aside}
            className="gside"
            id="game-details"
            ref={detailsRef}
          >
            <GameDetails game={list[cur]} t={t} />
          </aside>
        </div>
        <div className="section-action games-all">
          <a
            className="btn section-primary"
            href={allGamesHref}
          >
            {t.seeAll} <Arrow />
          </a>
        </div>
      </div>
    </section>
  );
}

const PAUSE_STYLE: CSSProperties = {
  marginTop: 12,
  background: "none",
  border: 0,
  color: "#a894ff",
  cursor: "pointer",
  padding: "8px 0",
  font: "500 12px Inter",
};
