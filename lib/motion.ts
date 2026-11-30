/** Auto-advance dwell for the site carousels and sliders (featured news, featured games, game gallery). */
export const AUTO_ADVANCE_MS = 6500;

/** Shared event used by the hero pause control to pause WebGL scenes. */
const HERO_MOTION_EVENT = 'hero-motion';

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function dispatchHeroMotion(running: boolean): void {
  window.dispatchEvent(new CustomEvent<boolean>(HERO_MOTION_EVENT, { detail: running }));
}

export function onHeroMotion(listener: (running: boolean) => void): () => void {
  const handler = (event: Event) => listener((event as CustomEvent<boolean>).detail);
  window.addEventListener(HERO_MOTION_EVENT, handler);
  return () => window.removeEventListener(HERO_MOTION_EVENT, handler);
}
