"use client";

import { useEffect } from "react";

/**
 * Scroll reveal for the seasons page: transform and opacity only, once, with a short stagger.
 * Same pattern as the games page. Nothing is hidden unless this runs, so a no-JS read shows all.
 */
export default function SeasonsMotion() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const targets: HTMLElement[] = [];
    const add = (el: Element, step = 0) => {
      const h = el as HTMLElement;
      h.classList.add("ar-rise");
      h.style.setProperty("--d", `${Math.min(step, 4) * 80}ms`);
      targets.push(h);
    };
    document.querySelectorAll(".gm-hero-body > *").forEach((c, i) => add(c, i));
    document.querySelectorAll(".sn-picks > *").forEach((c, i) => add(c, i));
    document
      .querySelectorAll(".sn-chapter:not([hidden]) .sn-part, .sn-chapter:not([hidden]) .sn-stats, .sn-chapter:not([hidden]) .sn-poster, .sn-next-card")
      .forEach((c) => add(c));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );
    targets.forEach((t) => io.observe(t));

    // Chapters hidden at mount reveal everything the moment they open: the chapter card itself
    // runs the fade, and its sections run the same rise keyframes. (The observer only manages the
    // chapter that was visible on load; elements revealed this way need no observer.)
    const switcher = document.querySelector(".sn-picks");
    const onPick = () => {
      requestAnimationFrame(() => {
        document
          .querySelectorAll(".sn-chapter:not([hidden]) .sn-part:not(.in), .sn-chapter:not([hidden]) .sn-stats:not(.in), .sn-chapter:not([hidden]) .sn-poster:not(.in)")
          .forEach((c, i) => {
            const h = c as HTMLElement;
            h.classList.add("ar-rise", "in");
            h.style.setProperty("--d", `${Math.min(i, 4) * 60}ms`);
          });
      });
    };
    switcher?.addEventListener("click", onPick);
    return () => {
      io.disconnect();
      switcher?.removeEventListener("click", onPick);
    };
  }, []);
  return null;
}
