"use client";

import { useEffect } from "react";

/** Scroll reveal for the games page: transform and opacity only, once, with a short stagger. Nothing is hidden unless this runs. */
export default function GamesMotion() {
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
    document.querySelectorAll(".gm-feat, .gm-tools, .gm-cta, .gm-sec > h2, .gm-sec > .gm-lede").forEach((c) => add(c));
    document.querySelectorAll(".gm-grid > li").forEach((c, i) => add(c, i % 3));
    document.querySelectorAll(".gm-tl > li, .gm-res > li").forEach((c, i) => add(c, i % 3));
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
    return () => io.disconnect();
  }, []);
  return null;
}
