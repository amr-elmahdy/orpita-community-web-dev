"use client";

import { useEffect } from "react";

type Variant = "article" | "games" | "seasons";

/**
 * Scroll reveal: blocks, cards and tiles rise and fade in once as they enter the viewport,
 * with a short stagger between siblings. Only transform and opacity animate. Nothing is hidden
 * unless this script runs, and nothing runs under prefers-reduced-motion. The seasons variant also
 * reveals a chapter's sections the moment its tab opens.
 */
export default function RevealMotion({ variant }: { variant: Variant }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const targets: HTMLElement[] = [];
    const add = (el: Element | null, step = 0) => {
      if (!el || el.classList.contains("ar-rv") || el.closest(".ar-banner")) return;
      const h = el as HTMLElement;
      /* Already on screen at mount (heroes): leave it visible, no fade from blank. */
      const r = h.getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) return;
      h.classList.add("ar-rise");
      h.style.setProperty("--d", `${Math.min(step, 4) * 40}ms`);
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
    } else if (variant === "seasons") {
      document.querySelectorAll(".gm-hero-body > *").forEach((c, i) => add(c, i));
      document.querySelectorAll(".sn-rail > *").forEach((c, i) => add(c, i));
      document
        .querySelectorAll(".sn-chapter:not([hidden]) .sn-part, .sn-chapter:not([hidden]) .sn-stats, .sn-chapter:not([hidden]) .sn-poster, .sn-next-card")
        .forEach((c) => add(c));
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

    // Chapters hidden at mount reveal everything the moment they open: the chapter card itself
    // runs the fade, and its sections run the same rise keyframes. (The observer only manages the
    // chapter that was visible on load; elements revealed this way need no observer.)
    const switcher = variant === "seasons" ? document.querySelector(".sn-rail") : null;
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
  }, [variant]);
  return null;
}
