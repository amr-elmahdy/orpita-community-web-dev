"use client";

import { useEffect, useId, useRef, useState } from "react";
import { starFill } from "@/lib/game-stats";
import { STAR_PATH } from "./star-path";
const wave = (y: number, amp: number) => `M-24 ${y} q 3 ${-amp} 6 0${" t 6 0".repeat(11)} V30 H-24 Z`;

/** Rating star filled with a liquid: it rises when the star scrolls into view, then the surface keeps moving. */
export default function LiquidStar({ value, size = 104 }: { value: number; size?: number }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setOn(true);
    const io = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry?.isIntersecting) {
        setOn(true);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const y = 21.4 - (18.6 * starFill(value)) / 100;
  return (
    <svg ref={ref} className={`gp-star gp-liquid-star${on ? " on" : ""}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={STAR_PATH} />
        </clipPath>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--v3)" />
          <stop offset="1" stopColor="var(--v4-hi)" />
        </linearGradient>
      </defs>
      <path d={STAR_PATH} className="gp-star-base" />
      <g clipPath={`url(#${id})`}>
        <g className="gp-liquid" style={{ ["--lift" as string]: `${26 - y}px` }}>
          <path className="gp-wave gp-wave-b" d={wave(y, 1.1)} fill="var(--v4)" opacity=".9" />
          <path className="gp-wave gp-wave-a" d={wave(y + 0.5, 1.5)} fill={`url(#${id}f)`} />
        </g>
      </g>
      <path d={STAR_PATH} className="gp-star-line" />
    </svg>
  );
}
