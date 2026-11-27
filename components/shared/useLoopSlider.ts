"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Looping slider state: slides move right to left, with a clone at each end so the loop never jumps.
 * Render `[last, ...items, first]` and translate the track by `idx * 100%`. The real slides are idx 1..count.
 * Auto-advances; `pause` and `resume` stop and restart it (hover, focus, touch). Off for reduced motion.
 */
export function useLoopSlider(count: number, everyMs: number) {
  const [idx, setIdx] = useState(1);
  const [instant, setInstant] = useState(false);
  const paused = useRef(false);
  const reduced = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const busy = useRef(false);
  const busyTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Navigation: one move at a time; `busy` blocks clicks while a slide is still travelling.
  const move = useCallback((to: number | ((i: number) => number)) => {
    if (busy.current) return;
    busy.current = true;
    if (busyTimer.current) clearTimeout(busyTimer.current);
    busyTimer.current = setTimeout(() => (busy.current = false), 1100);
    setInstant(false);
    setIdx(to);
  }, []);
  const next = useCallback(() => move((i) => i + 1), [move]);
  const prev = useCallback(() => move((i) => i - 1), [move]);
  const goTo = useCallback((slide: number) => move(slide + 1), [move]);

  // Auto-advance timer: re-armed after every slide change, off for reduced motion or while paused.
  const arm = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    if (reduced.current || paused.current || count < 2) return;
    timer.current = setTimeout(next, everyMs);
  }, [count, next, everyMs]);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useEffect(() => {
    arm();
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [idx, arm]);

  // After sliding onto a clone, jump to the matching real slide without animating.
  const onEnd = (e: React.TransitionEvent) => {
    if (e.target !== e.currentTarget) return;
    busy.current = false;
    if (idx === count + 1 || idx === 0) {
      setInstant(true);
      setIdx(idx === 0 ? count : 1);
    }
  };
  useEffect(() => {
    if (!instant) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setInstant(false)));
    return () => cancelAnimationFrame(id);
  }, [instant]);

  const pause = () => {
    paused.current = true;
    if (timer.current) clearTimeout(timer.current);
  };
  const resume = () => {
    paused.current = false;
    arm();
  };

  /** Index of the visible real slide, 0-based. */
  const cur = (((idx - 1) % count) + count) % count;
  return { idx, cur, instant, next, prev, goTo, onEnd, pause, resume };
}
