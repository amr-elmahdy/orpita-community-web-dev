/** The hero word ("GAME MAKERS") and the hero stats count-up. */
export interface HeroWords {
  /** Kept for the i18n shape; the word no longer cycles through roles. */
  entrance: readonly string[];
  /** Kept for the i18n shape; the word no longer cycles through roles. */
  steady: readonly string[];
  home: string;
}

export interface WordAnimator {
  /** Settle the word at rest. */
  start(entrance: boolean): void;
  /** Stop and show the current word at rest. */
  stop(): void;
  /** Stop and reset to the home word. */
  reset(): void;
  destroy(): void;
}

/**
 * The hero word does not move on its own: the opening fade-up is the sheet's `heroWordRise`, and
 * nothing loops after it. The rise lives in CSS rather than here because the word is painted before
 * this code runs, so a JS rise would show the word at rest for a moment first and then jump back
 * down to start. The pause control and the reduced-motion rule already reach that animation.
 *
 * What is left is the resting state, which is also the state the animator used to write inline:
 * the glow rides in `--word-glow` because a filter declaration here would have to be repeated by
 * every frame the word was animated.
 */
export function createWordAnimator(word: HTMLElement, words: HeroWords): WordAnimator {
  const rest = () => {
    word.textContent = words.home;
    word.style.opacity = '1';
    word.style.filter = 'var(--word-glow, none)';
    word.style.transform = 'none';
  };
  return {
    start() {
      rest();
    },
    stop() {
      rest();
    },
    reset() {
      rest();
    },
    destroy() {},
  };
}

/** Counts the hero stats up once they scroll into view. Returns a disposer. */
export function animateHeroStats(stats: HTMLElement): () => void {
  let raf = 0;
  const observer = new IntersectionObserver(
    ([entry], obs) => {
      if (!entry || !entry.isIntersecting) return;
      obs.disconnect();
      const numbers = [...stats.querySelectorAll<HTMLElement>('[data-hero-count]')];
      numbers.forEach((x) => x.setAttribute('aria-label', x.textContent || ''));
      const begin = performance.now() + 1450;
      const frame = (now: number) => {
        const t = Math.max(0, Math.min(1, (now - begin) / 1400));
        numbers.forEach((x) => {
          x.textContent = Math.round(Number(x.dataset.heroCount) * (1 - Math.pow(1 - t, 3))) + '+';
        });
        if (t < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    },
    { threshold: 0.5 },
  );
  observer.observe(stats);
  return () => {
    observer.disconnect();
    cancelAnimationFrame(raf);
  };
}
