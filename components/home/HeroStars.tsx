"use client";

import { useEffect, useRef } from "react";
import { onHeroMotion, prefersReducedMotion } from "@/lib/motion";

/**
 * Star field behind the hero's upper half. Crisp points only: no blur, no bloom and no glow,
 * so it reads as sky rather than as more of the wave. Each star twinkles on its own period.
 * Pause comes from the same hero-motion event the wave listens to, and pausing cancels the
 * frame loop rather than letting it coast.
 */
type Star = { x: number; y: number; size: number; base: number; phase: number; period: number; flare: number };

/** Small deterministic generator so the field is identical on every load and resize. */
function seeded(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export default function HeroStars() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    host.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let stars: Star[] = [];
    let raf = 0;
    let t = 0;
    let last = 0;
    let w = 0;
    let h = 0;
    let paused = prefersReducedMotion();

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = host.clientWidth;
      h = host.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const rand = seeded(20261208);
      const count = Math.max(80, Math.round((w / 1360) * 240));
      stars = [];
      for (let i = 0; i < count; i += 1) {
        // Biased to the top: most stars sit in the first third, none reach the wave.
        const y = Math.pow(rand(), 1.9) * h * 0.62;
        stars.push({
          x: rand() * w,
          y,
          size: 1 + Math.floor(rand() * 2) * 0.5,
          base: 0.25 + rand() * 0.75,
          phase: rand() * Math.PI * 2,
          period: 2.6 + rand() * 5.4,
          flare: 0,
        });
      }
      // Only the brightest few carry a cross flare.
      stars.sort((a, b) => b.base - a.base);
      stars.slice(0, 6).forEach((star, i) => {
        star.flare = 2.5 + (i % 2);
      });
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const fadeFrom = h * 0.34;
      const fadeTo = h * 0.58;
      for (const s of stars) {
        const fade = 1 - Math.max(0, Math.min(1, (s.y - fadeFrom) / (fadeTo - fadeFrom)));
        const twinkle = 0.55 + 0.45 * Math.sin((t / s.period) * Math.PI * 2 + s.phase);
        const alpha = s.base * twinkle * fade;
        if (alpha <= 0.02) continue;
        const px = Math.round(s.x);
        const py = Math.round(s.y);
        ctx.fillStyle = `rgba(245,240,248,${alpha.toFixed(3)})`;
        ctx.fillRect(px, py, s.size, s.size);
        if (s.flare) {
          const arm = s.flare * (0.6 + 0.4 * twinkle);
          ctx.fillStyle = `rgba(245,240,248,${(alpha * 0.6).toFixed(3)})`;
          ctx.fillRect(px - arm, py + (s.size - 1) / 2, arm * 2 + s.size, 1);
          ctx.fillRect(px + (s.size - 1) / 2, py - arm, 1, arm * 2 + s.size);
        }
      }
    };

    const step = (now: number) => {
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      t += dt;
      draw();
      raf = requestAnimationFrame(step);
    };

    const stop = () => {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      last = 0;
    };

    const start = () => {
      if (raf || paused) return;
      last = 0;
      raf = requestAnimationFrame(step);
    };

    build();
    draw();
    start();

    const onResize = () => {
      build();
      draw();
    };
    window.addEventListener("resize", onResize);

    const offMotion = onHeroMotion((running) => {
      paused = !running;
      if (paused) stop();
      else start();
    });

    return () => {
      stop();
      offMotion();
      window.removeEventListener("resize", onResize);
      canvas.remove();
    };
  }, []);

  return <div aria-hidden="true" id="hero10-stars" ref={hostRef} />;
}
