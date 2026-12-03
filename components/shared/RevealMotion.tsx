"use client";

import { useEffect } from "react";

type Variant = "article" | "games";

/**
 * Scroll reveal: blocks, cards and tiles rise and fade in once as they enter the viewport,
 * with a short stagger between siblings. Only transform and opacity animate. Nothing is hidden
 * unless this script runs, and nothing runs under prefers-reduced-motion.
 */
export default function RevealMotion({ variant }: { variant: Variant }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const targets: HTMLElement[] = [];
    const add = (el: Element | null, step = 0) => {
      if (!el || el.classList.contains("ar-rv") || el.closest(".ar-banner")) return;
      const h = el as HTMLElement;
      h.classList.add("ar-rise");
      h.style.setProperty("--d", `${Math.min(step, 4) * 80}ms`);
      targets.push(h);
    };
    if (variant === "article") {
      document.querySelectorAll(".ar-body > *").forEach((block) => {
        if (block.matches(".ar-sx")) {
          [...block.children].forEach((c, i) => add(c, i));
        } else if (block.matches(".ar-facts, .ar-people, .ar-steps")) {
          [...block.children].forEach((c, i) => add(c, i % 4));
        } else {
          add(block);
        }
      });
      add(document.querySelector(".ar-comments"));
      document.querySelectorAll(".ar-more .wrap > h2").forEach((h) => add(h));
      document.querySelectorAll(".ar-more .news > *").forEach((c, i) => add(c, i % 2));
    } else {
      document.querySelectorAll(".gm-hero-body > *").forEach((c, i) => add(c, i));
      document.querySelectorAll(".gm-feat, .gm-tools, .gm-itch, .gm-sec > h2, .gm-sec > .gm-lede").forEach((c) => add(c));
      document.querySelectorAll(".gm-grid > li").forEach((c, i) => add(c, i % 3));
    }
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
  }, [variant]);
  return null;
}
