"use client";

import { useEffect, useRef, useState } from "react";
import {
  animateHeroStats,
  createWordAnimator,
  type HeroWords,
  type WordAnimator,
} from "@/lib/hero-word";
import { dispatchHeroMotion } from "@/lib/motion";

/**
 * Hero pause control. Drives the rotating word, the stats count-up and tells the
 * WebGL scenes (wave, mascots) whether motion is running.
 * `running` is null until the reduced-motion preference is read, so nothing flashes.
 */
export default function HeroMotion({ words, pause, resume }: { words: HeroWords; pause: string; resume: string }) {
  const [running, setRunning] = useState<boolean | null>(null);
  const animator = useRef<WordAnimator | null>(null);
  const played = useRef(false);

  // Read the reduced-motion preference and follow changes to it.
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setRunning(!mq.matches);
    const onChange = () => {
      setRunning(!mq.matches);
      animator.current?.reset();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  // Rotating word and stats count-up.
  useEffect(() => {
    const word = document.getElementById("hero9-word");
    const stats = document.querySelector<HTMLElement>(".h21-stats");
    animator.current = word ? createWordAnimator(word, words) : null;
    const stopStats =
      stats && !matchMedia("(prefers-reduced-motion: reduce)").matches
        ? animateHeroStats(stats)
        : undefined;
    return () => {
      animator.current?.destroy();
      animator.current = null;
      stopStats?.();
    };
  }, [words]);

  // Apply running state.
  useEffect(() => {
    if (running === null) return;
    document.documentElement.classList.toggle("hero-motion-paused", !running);
    dispatchHeroMotion(running);
    if (running) {
      animator.current?.start(!played.current);
      played.current = true;
    } else {
      played.current = true;
      animator.current?.stop();
    }
  }, [running]);

  const isRunning = running !== false;
  return (
    <button
      className="hero10-pause"
      id="pause-hero"
      type="button"
      aria-pressed={!isRunning}
      onClick={() => setRunning(!isRunning)}
    >
      <svg aria-hidden="true" viewBox="0 0 12 12">
        {isRunning ? (
          <>
            <rect x="1.5" y="1" width="3" height="10" rx="1" />
            <rect x="7.5" y="1" width="3" height="10" rx="1" />
          </>
        ) : (
          <path d="M2.5 1.4v9.2a.6.6 0 0 0 .92.5l7-4.6a.6.6 0 0 0 0-1l-7-4.6a.6.6 0 0 0-.92.5z" />
        )}
      </svg>
      <span className="vh">{isRunning ? pause : resume}</span>
    </button>
  );
}
