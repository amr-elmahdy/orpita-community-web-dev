import { useLayoutEffect, useRef } from "react";

/**
 * Cards glide to their new place when a list changes (transform only, skipped for reduced motion).
 * Call `snapshot()` just before changing the list, and pass `list` so the move runs after it renders.
 * Put `track(key)` on each item as its ref.
 */
export function useFlip(list: unknown) {
  const refs = useRef(new Map<string, HTMLElement>());
  const before = useRef(new Map<string, DOMRect>());
  const snapshot = () => {
    before.current = new Map();
    refs.current.forEach((el, k) => before.current.set(k, el.getBoundingClientRect()));
  };
  useLayoutEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !before.current.size) return;
    refs.current.forEach((el, k) => {
      const a = before.current.get(k);
      if (!a || !el.animate) return;
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left;
      const dy = a.top - b.top;
      if (!dx && !dy) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 420, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)" });
    });
    before.current = new Map();
  }, [list]);
  const track = (key: string) => (el: HTMLElement | null) => {
    if (el) refs.current.set(key, el);
    else refs.current.delete(key);
  };
  return { snapshot, track };
}
