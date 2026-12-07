"use client";

import { useId, useState } from "react";
import { GLYPHS } from "./AvatarGlyphs";

// The built-in set is never empty, so the first one is the fallback for an unknown pick. Checked once
// at module load, so every read below has a defined glyph without asserting it at each use.
const GLYPH_FALLBACK = GLYPHS[0];
if (!GLYPH_FALLBACK) throw new Error("AvatarGlyphs: GLYPHS must not be empty");

/** A stable pick from the built-in avatars for one person, so a fallback never changes between loads. */
const seedIndex = (seed: string, n: number) => {
  let h = 0;
  for (let i = 0; i < seed.length; i += 1) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h % n;
};

/**
 * Built-in SVG avatar (number) or an image URL (imported comments). Always round.
 * An image that fails to load (a file that was never added) falls back to a built-in avatar
 * instead of a broken picture; the pick follows `seed`, so the same person keeps the same one.
 */
export default function Avatar({ value, size = 48, seed }: { value: number | string; size?: number; seed?: string }) {
  const id = useId();
  const [broken, setBroken] = useState(false);
  const fallback = seed ? GLYPHS[seedIndex(seed, GLYPHS.length)] ?? GLYPH_FALLBACK : GLYPH_FALLBACK;
  const g = typeof value === "number" ? GLYPHS[value] ?? GLYPH_FALLBACK : fallback;
  if (typeof value === "string" && !broken) {
    return (
      <img
        className="gp-avatar"
        src={value}
        width={size}
        height={size}
        alt=""
        loading="lazy"
        onError={() => setBroken(true)}
      />
    );
  }
  return (
    <svg className="gp-avatar" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="24" cy="24" r="24" />
        </clipPath>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g.a} />
          <stop offset="1" stopColor={g.b} />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>{g.art}</g>
      <circle cx="24" cy="24" r="23.2" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.5" />
    </svg>
  );
}
