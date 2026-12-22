"use client";

import { useEffect, useMemo, useRef, type KeyboardEvent } from "react";
import type { Game } from "@/content/games";
import metricsFile from "@/public/game-metrics.json";
import type { Messages } from "@/i18n";
import { fill } from "@/i18n";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { useStageClock } from "../shared/useStageClock";
import PauseChip from "../shared/PauseChip";
import Arrow from "../shared/Arrow";
import Button from "../shared/Button";
import GameDetails from "./GameDetails";

interface MetricsFile {
  schema: number;
  games: {
    id: number;
    playCount?: number;
    rating?: { value: number; count: number } | null;
  }[];
}

/**
 * Aggregate play counts and ratings, read at build time so the numbers are in the
 * server HTML instead of arriving after load. A schema this build does not know
 * leaves the embedded values alone.
 */
const METRICS = metricsFile as MetricsFile;

/** Apply the aggregate metrics to the games. Anything missing keeps the embedded value. */
function withMetrics(games: Game[]): Game[] {
  if (METRICS.schema !== 1 || !Array.isArray(METRICS.games)) return games;
  return games.map((g) => {
    const m = METRICS.games.find((x) => x.id === g.gameId);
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
  });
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
  const list = useMemo(() => withMetrics(initialGames), [initialGames]);
  const reducedMotion = useReducedMotion();

  const sectionRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const thumbsRef = useRef<HTMLDivElement>(null);
  const detailsRef = useRef<HTMLElement>(null);
  const thumbRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const { cur, paused, show, setPaused } = useStageClock({
    length: list.length,
    rootRef: sectionRef,
    stageRef,
    thumbRefs,
    reducedMotion,
  });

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

  const onThumbKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const n = list.length;
    let next = i;
    if (e.key === "ArrowRight") next = (i + 1) % n;
    else if (e.key === "ArrowLeft") next = (i + n - 1) % n;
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
            style={{ backgroundImage: `url(${list[cur]?.image ?? ""})` }}
          />
          <div>
            <div className="gstage" id="gstage" ref={stageRef}>
              {list.map((g, i) => (
                <div
                  className={i === cur ? "slide on" : "slide"}
                  inert={i !== cur}
                  key={g.slug}
                >
                  <img src={g.image} width={960} height={540} alt={fill(t.coverAlt, { title: g.title })} loading={i === 0 ? "eager" : "lazy"} decoding="async" />
                  <div className="info">
                    <h3>{g.title}</h3>
                    <p>{g.brief}</p>
                    <div className="game-actions">
                      <Button variant="smallSecondary" href={g.url}>
                        {t.visit} <Arrow />
                      </Button>
                      {g.story && (
                        <Button variant="smallTertiary" href={g.story}>
                          {t.story} <Arrow />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              <PauseChip paused={paused} onToggle={() => setPaused(!paused)} pauseLabel={t.pause} resumeLabel={t.resume} />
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
                  <img src={g.image} width={320} height={180} alt="" loading="lazy" decoding="async" />
                  <svg className="thumb-progress" aria-hidden="true">
                    <rect pathLength={100} />
                  </svg>
                </button>
              ))}
            </div>
          </div>
          <aside
            aria-label={t.aside}
            className="gside"
            id="game-details"
            ref={detailsRef}
          >
            {list[cur] && <GameDetails game={list[cur]} t={t} />}
          </aside>
        </div>
        <div className="section-action games-all">
          <Button variant="sectionPrimary" href={allGamesHref}>
            {t.seeAll} <Arrow />
          </Button>
        </div>
      </div>
    </section>
  );
}
