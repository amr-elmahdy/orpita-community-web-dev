"use client";

import { useEffect, useId, useRef, useState } from "react";
import { starFill } from "@/lib/game-stats";

const STAR = "M12.00,3.60 L14.70,9.18 L20.84,10.03 L16.37,14.32 L17.47,20.42 L12.00,17.50 L6.53,20.42 L7.63,14.32 L3.16,10.03 L9.30,9.18 Z";
const wave = (y: number, amp: number) => `M-24 ${y} q 3 ${-amp} 6 0${" t 6 0".repeat(11)} V30 H-24 Z`;

/** Rating star filled with a liquid: it rises when the star scrolls into view, then the surface keeps moving. */
export default function LiquidStar({ value, size = 104 }: { value: number; size?: number }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return setOn(true);
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const y = 21.4 - (18.6 * starFill(value)) / 100;
  return (
    <svg ref={ref} className={`gp-star gp-liquid-star${on ? " on" : ""}`} width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <path d={STAR} />
        </clipPath>
        <linearGradient id={`${id}f`} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--v3)" />
          <stop offset="1" stopColor="#c4b5fd" />
        </linearGradient>
      </defs>
      <path d={STAR} className="gp-star-base" />
      <g clipPath={`url(#${id})`}>
        <g className="gp-liquid" style={{ ["--lift" as string]: `${26 - y}px` }}>
          <path className="gp-wave gp-wave-b" d={wave(y, 1.1)} fill="#c4b5fd" opacity=".55" />
          <path className="gp-wave gp-wave-a" d={wave(y + 0.5, 1.5)} fill={`url(#${id}f)`} />
        </g>
      </g>
      <path d={STAR} className="gp-star-line" />
    </svg>
  );
}
