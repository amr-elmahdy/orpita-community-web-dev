"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { AUTO_ADVANCE_MS } from "@/lib/motion";

type Options = {
  /** How many slides the stage holds. Fewer than two never auto-advances. */
  length: number;
  /** The element that takes the pointer and focus listeners: the whole stage box. */
  rootRef: RefObject<HTMLElement | null>;
  /** The element the visibility observer watches: the slides themselves. */
  stageRef: RefObject<HTMLElement | null>;
  /** The thumbnails, so each one can show its own share of the wait. */
  thumbRefs?: RefObject<(HTMLButtonElement | null)[]>;
  /** True under prefers-reduced-motion, where the stage starts paused. */
  reducedMotion: boolean;
  /** While this ref reads true the clock holds, for a slide that plays something. */
  heldRef?: RefObject<boolean>;
  /** Called after the stage moves, so a surface can drop its own per-slide state. */
  onShow?: (index: number) => void;
};

/**
 * The auto-advance clock the game stage and the game gallery share: which slide is showing, how
 * long it has left, and the one set of rules that decide when it may move. It advances only while
 * the stage is on screen, the pointer is elsewhere, nothing inside has focus and the tab is
 * visible; a surface can hold it with `heldRef` while it plays a video, and reduced motion parks
 * it. The clock lives in refs so the animation frame never re-renders the page.
 */
export function useStageClock({ length, rootRef, stageRef, thumbRefs, reducedMotion, heldRef, onShow }: Options) {
  const [cur, setCur] = useState(0);
  const [paused, setPausedState] = useState(false);
  const clock = useRef({
    cur: 0,
    remaining: AUTO_ADVANCE_MS,
    lastTick: 0,
    visible: false,
    hovered: false,
    focused: false,
    paused: false,
  });

  const show = useCallback(
    (i: number) => {
      const c = clock.current;
      c.cur = i;
      c.remaining = AUTO_ADVANCE_MS;
      c.lastTick = 0;
      setCur(i);
      onShow?.(i);
    },
    [onShow],
  );

  const setPaused = useCallback((value: boolean) => {
    clock.current.paused = value;
    clock.current.lastTick = 0;
    setPausedState(value);
  }, []);

  // Reduced motion starts paused and follows the preference.
  useEffect(() => {
    setPaused(reducedMotion);
  }, [reducedMotion, setPaused]);

  const step = useCallback(
    (d: number) => {
      if (length > 0) show((clock.current.cur + d + length) % length);
    },
    [length, show],
  );

  useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage || length < 2) return;
    const c = clock.current;
    let raf = 0;
    const progress = () => {
      const elapsed = 1 - c.remaining / AUTO_ADVANCE_MS;
      thumbRefs?.current.forEach((el, k) =>
        el?.style.setProperty("--game-progress", String(k === c.cur ? elapsed : 0)),
      );
    };
    const tick = (t: number) => {
      const running =
        !c.paused && !(heldRef?.current ?? false) && c.visible && !c.hovered && !c.focused && !document.hidden;
      if (running && c.lastTick) {
        c.remaining = Math.max(0, c.remaining - (t - c.lastTick));
        if (c.remaining === 0) show((c.cur + 1) % length);
      }
      c.lastTick = running ? t : 0;
      progress();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const io = new IntersectionObserver(
      ([e]) => {
        c.visible = e?.isIntersecting ?? false;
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
        c.focused = root.contains(document.activeElement);
        reset();
      });
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    document.addEventListener("visibilitychange", reset);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("focusin", onFocusIn);
      root.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("visibilitychange", reset);
    };
  }, [length, rootRef, stageRef, thumbRefs, heldRef, show, setPaused]);

  return { cur, paused, show, step, setPaused };
}
