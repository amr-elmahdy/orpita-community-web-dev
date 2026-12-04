import { useId } from "react";
import { GLYPHS } from "./AvatarGlyphs";

/** Built-in SVG avatar (number) or an image URL (imported comments). Always round. */
export default function Avatar({ value, size = 48 }: { value: number | string; size?: number }) {
  const id = useId();
  if (typeof value === "string") {
    return <img className="gp-avatar" src={value} width={size} height={size} alt="" loading="lazy" />;
  }
  const g = GLYPHS[value] ?? GLYPHS[0];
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

