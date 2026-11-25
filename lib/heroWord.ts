/** Rotating hero word ("GAME MAKERS" cycles through roles) with an entrance sequence. */
const ENTRANCE = [
  'DEVELOPERS', 'DREAMERS', 'DESIGNERS', 'ARTISTS', 'PROGRAMMERS', 'WRITERS', 'COMPOSERS', 'TESTERS',
  'ANIMATORS', 'STORYTELLERS', 'ILLUSTRATORS', 'EXPERIMENTERS', 'BUILDERS', 'THINKERS', 'LEARNERS',
  'TEAMMATES', 'GAME MAKERS',
];
const STEADY = ['DEVELOPERS', 'DREAMERS', 'DESIGNERS', 'ARTISTS', 'PROGRAMMERS', 'WRITERS', 'GAME MAKERS'];
const HOME = 'GAME MAKERS';

interface Segment {
  txt: string;
  from: string;
  at: number;
  exit: number;
  enter: number;
  hold: number;
}

function curve(x: number, x1: number, y1: number, x2: number, y2: number): number {
  let lo = 0;
  let hi = 1;
  let t = 0.5;
  for (let i = 0; i < 12; i++) {
    t = (lo + hi) / 2;
    const u = 1 - t;
    const bx = 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t;
    if (bx < x) lo = t;
    else hi = t;
  }
  const u = 1 - t;
  return 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t;
}

export interface WordAnimator {
  /** Start animating. `entrance` plays the opening sequence, otherwise the steady loop. */
  start(entrance: boolean): void;
  /** Stop and show the current word at rest. */
  stop(): void;
  /** Stop and reset to the home word. */
  reset(): void;
  destroy(): void;
}

export function createWordAnimator(word: HTMLElement): WordAnimator {
  const segments: Segment[] = [];
  let end = 1600;
  ENTRANCE.forEach((txt, j) => {
    const d = Math.max(50, 310 * Math.pow(0.83, j));
    const hold = Math.max(45, 240 * Math.pow(0.8, j));
    segments.push({ txt, from: j ? ENTRANCE[j - 1] : HOME, at: end, exit: d, enter: d * 1.3, hold });
    end += d * 2.3 + hold;
  });

  let running = false;
  let phase: 'entrance' | 'steady' = 'entrance';
  let start = performance.now();
  let raf = 0;

  const rest = (txt: string) => {
    word.textContent = txt;
    word.style.opacity = '1';
    word.style.filter = 'none';
    word.style.transform = 'none';
  };
  const paint = (txt: string, p: number, enter: boolean) => {
    word.textContent = txt;
    const eased = enter ? curve(p, 0.16, 1, 0.3, 1) : curve(p, 0.55, 0, 0.9, 0.45);
    const visible = enter ? eased : 1 - eased;
    word.style.opacity = String(0.18 + 0.82 * visible);
    word.style.filter = `blur(${12 * (1 - visible)}px)`;
    word.style.transform = `translateY(${(enter ? 30 : -30) * (1 - visible)}px) scale(${0.94 + 0.06 * visible})`;
  };

  function frame(now: number) {
    raf = 0;
    if (!running || document.hidden) return;
    raf = requestAnimationFrame(frame);
    const t = now - start;
    if (phase === 'entrance') {
      if (t >= end) {
        phase = 'steady';
        start = now;
        rest(HOME);
        return;
      }
      const seg = [...segments].reverse().find((x) => t >= x.at);
      if (!seg) {
        rest(HOME);
        return;
      }
      const q = t - seg.at;
      if (q < seg.exit) paint(seg.from, q / seg.exit, false);
      else if (q < seg.exit + seg.enter) paint(seg.txt, (q - seg.exit) / seg.enter, true);
      else rest(seg.txt);
    } else {
      const span = 3560;
      const idx = Math.floor(t / span);
      const q = t % span;
      const prev = idx ? STEADY[(idx - 1) % STEADY.length] : HOME;
      const next = STEADY[idx % STEADY.length];
      if (q < 2800) rest(prev);
      else if (q < 3100) paint(prev, (q - 2800) / 300, false);
      else paint(next, (q - 3100) / 460, true);
    }
  }

  const kick = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };
  const onVisibility = () => {
    if (!document.hidden && running) {
      phase = 'steady';
      start = performance.now();
      kick();
    }
  };
  document.addEventListener('visibilitychange', onVisibility);

  return {
    start(entrance) {
      running = true;
      phase = entrance ? 'entrance' : 'steady';
      start = performance.now();
      kick();
    },
    stop() {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
      rest(word.textContent || HOME);
    },
    reset() {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
      rest(HOME);
    },
    destroy() {
      running = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', onVisibility);
    },
  };
}

/** Counts the hero stats up once they scroll into view. Returns a disposer. */
export function animateHeroStats(stats: HTMLElement): () => void {
  let raf = 0;
  const observer = new IntersectionObserver(
    ([entry], obs) => {
      if (!entry.isIntersecting) return;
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
