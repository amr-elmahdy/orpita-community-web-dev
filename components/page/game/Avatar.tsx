import { useId } from "react";

/** Eight illustrated characters, each with its own look and mood. Index 0..7 is stored on the comment. */
const INK = "#2a1d3a";
const eyes = (x1: number, x2: number, y: number, r = 2) => (
  <g>
    <circle cx={x1} cy={y} r={r} fill={INK} />
    <circle cx={x2} cy={y} r={r} fill={INK} />
    <circle cx={x1 + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
    <circle cx={x2 + r * 0.35} cy={y - r * 0.35} r={r * 0.35} fill="#fff" />
  </g>
);
const GLYPHS: { name: string; a: string; b: string; art: React.ReactNode }[] = [
  {
    // Fox: sly and quick, one eyebrow up
    name: "Fox",
    a: "#ffd9a8",
    b: "#f4a261",
    art: (
      <g>
        <path d="M9 7l9 9-8 9z" fill="#e8742a" />
        <path d="M39 7l-9 9 8 9z" fill="#e8742a" />
        <path d="M11 11l5 5-4 5z" fill="#3b2a2a" opacity=".85" />
        <path d="M37 11l-5 5 4 5z" fill="#3b2a2a" opacity=".85" />
        <path d="M24 12c9 0 15 5 15 13 0 8-6 14-15 14S9 33 9 25c0-8 6-13 15-13z" fill="#f08a35" />
        <path d="M24 39c-6 0-11-3-14-8 3-4 8-6 14-6s11 2 14 6c-3 5-8 8-14 8z" fill="#fff6ea" />
        <path d="M24 24l-4 6h8z" fill="#fff6ea" />
        <ellipse cx="24" cy="31.4" rx="2.3" ry="1.7" fill={INK} />
        <path d="M19.5 20.5q2.2-1.4 4.2 0" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <path d="M27 18.6q3-1.9 5.6.2" stroke={INK} strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <ellipse cx="18.5" cy="23" rx="1.8" ry="2.2" fill={INK} />
        <ellipse cx="29.7" cy="23.4" rx="1.8" ry="1.3" fill={INK} />
        <path d="M25 34c2 1.2 4 .6 5-1" stroke={INK} strokeWidth="1.3" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
  {
    // Robot: curious and precise
    name: "Robot",
    a: "#bfe9f5",
    b: "#4aa3c7",
    art: (
      <g>
        <path d="M24 5v6" stroke="#58606b" strokeWidth="2" strokeLinecap="round" />
        <circle cx="24" cy="5" r="2.6" fill="#ff5d5d" />
        <rect x="8" y="22" width="3.4" height="8" rx="1.7" fill="#7b8794" />
        <rect x="36.6" y="22" width="3.4" height="8" rx="1.7" fill="#7b8794" />
        <rect x="10" y="11" width="28" height="26" rx="8" fill="#e9eef3" />
        <rect x="10" y="11" width="28" height="26" rx="8" fill="none" stroke="#9aa6b2" strokeWidth="1.4" />
        <rect x="14" y="16" width="20" height="13" rx="5" fill="#1f2a37" />
        <rect x="17.5" y="20" width="4.4" height="5.4" rx="1.6" fill="#5ef2c3" />
        <rect x="26.1" y="20" width="4.4" height="5.4" rx="1.6" fill="#5ef2c3" />
        <path d="M20 33h8" stroke="#7b8794" strokeWidth="2" strokeLinecap="round" />
        <path d="M13 13.5q4-2 8-1.4" stroke="#fff" strokeWidth="1.6" strokeLinecap="round" opacity=".8" fill="none" />
      </g>
    ),
  },
  {
    // Dealer cat: calm, a little smug, top hat
    name: "Dealer cat",
    a: "#7e5bd6",
    b: "#2b1a55",
    art: (
      <g>
        <path d="M9 22l1-12 8 6z" fill="#3a3a48" />
        <path d="M39 22l-1-12-8 6z" fill="#3a3a48" />
        <path d="M11.5 18l.7-5.5 4 3z" fill="#e58aa5" />
        <path d="M36.5 18l-.7-5.5-4 3z" fill="#e58aa5" />
        <path d="M24 15c9 0 15 5 15 13s-6 12-15 12S9 36 9 28s6-13 15-13z" fill="#4a4a5a" />
        <path d="M17 6h14l-1.4 10h-11.2z" fill="#16131f" />
        <rect x="12" y="15" width="24" height="3.2" rx="1.6" fill="#16131f" />
        <rect x="17.8" y="12.4" width="12.4" height="2.4" fill="#d6405b" />
        <path d="M13 24.6q3.4-3 7 0q-3.4 1.4-7 0z" fill="#ffd54a" />
        <path d="M28 24.6q3.6-3 7 0q-3.6 1.4-7 0z" fill="#ffd54a" />
        <path d="M14.2 24.5q2.7-2.5 5.5 0" stroke={INK} strokeWidth="1.4" fill="none" />
        <rect x="16.3" y="23" width="1.6" height="3.2" rx=".8" fill={INK} />
        <rect x="30.1" y="23" width="1.6" height="3.2" rx=".8" fill={INK} />
        <path d="M22.4 29.5h3.2l-1.6 2z" fill="#e58aa5" />
        <path d="M24 31.5q-2 3-5 2M24 31.5q2 3 5 2" stroke="#d7d7e6" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M10 30l-5-1M10 32.5l-5 1.5M38 30l5-1M38 32.5l5 1.5" stroke="#d7d7e6" strokeWidth="1" strokeLinecap="round" />
      </g>
    ),
  },
  {
    // Ghost: shy and sleepy
    name: "Ghost",
    a: "#cfe0ff",
    b: "#7d93d9",
    art: (
      <g>
        <path d="M11 41V23c0-8 5-13 13-13s13 5 13 13v18l-4.3-3.4L29 41l-5-3.6L19 41l-3.7-3.4z" fill="#fdfdff" />
        <path d="M11 41V23c0-8 5-13 13-13" stroke="#e1e8ff" strokeWidth="2" fill="none" />
        <path d="M17 24q2.2 2.4 4.4 0M26.6 24q2.2 2.4 4.4 0" stroke={INK} strokeWidth="1.8" fill="none" strokeLinecap="round" />
        <ellipse cx="16.4" cy="28.6" rx="2.6" ry="1.7" fill="#ff9db5" opacity=".75" />
        <ellipse cx="31.6" cy="28.6" rx="2.6" ry="1.7" fill="#ff9db5" opacity=".75" />
        <ellipse cx="24" cy="30.4" rx="1.5" ry="1.9" fill={INK} />
        <path d="M33 13l1.2 2.6 2.6 1.2-2.6 1.2L33 20.6l-1.2-2.6-2.6-1.2 2.6-1.2z" fill="#fff" opacity=".9" />
      </g>
    ),
  },
  {
    // Astronaut: wide-eyed explorer
    name: "Astronaut",
    a: "#27346b",
    b: "#0f1534",
    art: (
      <g>
        <circle cx="10" cy="11" r=".9" fill="#fff" />
        <circle cx="38" cy="9" r="1.1" fill="#ffe58a" />
        <circle cx="39" cy="31" r=".8" fill="#fff" />
        <circle cx="8" cy="33" r="1" fill="#fff" opacity=".8" />
        <circle cx="24" cy="25" r="14.5" fill="#f4f6fb" />
        <circle cx="24" cy="25" r="14.5" fill="none" stroke="#c4cbe0" strokeWidth="1.6" />
        <rect x="12.5" y="17" width="23" height="16" rx="8" fill="#16204a" />
        <rect x="12.5" y="17" width="23" height="16" rx="8" fill="none" stroke="#ffb454" strokeWidth="1.6" />
        <path d="M15.5 21q4-3.6 9-3" stroke="#7aa2ff" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity=".8" />
        <circle cx="20" cy="25.4" r="2.5" fill="#fff" />
        <circle cx="28.4" cy="25.4" r="2.5" fill="#fff" />
        <circle cx="20.6" cy="25.8" r="1.2" fill="#16204a" />
        <circle cx="29" cy="25.8" r="1.2" fill="#16204a" />
        <path d="M21.4 30q2.6 1.9 5.2 0" stroke="#fff" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <rect x="21" y="38.5" width="6" height="3" rx="1.4" fill="#ff6b4a" />
        <circle cx="24" cy="10.8" r="1.8" fill="#ff6b4a" />
      </g>
    ),
  },
  {
    // Frog: cheerful and loud
    name: "Frog",
    a: "#e3f8a8",
    b: "#7ecf5a",
    art: (
      <g>
        <circle cx="14.5" cy="15" r="6.4" fill="#4fb23f" />
        <circle cx="33.5" cy="15" r="6.4" fill="#4fb23f" />
        <path d="M24 17c10 0 17 6 17 14 0 6-6 10-17 10S7 37 7 31c0-8 7-14 17-14z" fill="#5fc44c" />
        <circle cx="14.5" cy="15" r="4.4" fill="#fff" />
        <circle cx="33.5" cy="15" r="4.4" fill="#fff" />
        <circle cx="15.2" cy="15.6" r="2.2" fill={INK} />
        <circle cx="32.8" cy="15.6" r="2.2" fill={INK} />
        <circle cx="15.9" cy="14.8" r=".7" fill="#fff" />
        <circle cx="33.5" cy="14.8" r=".7" fill="#fff" />
        <path d="M11 30q13 10 26 0q-1 9-13 9T11 30z" fill="#2a5a2a" />
        <path d="M16 35q8 3.6 16 0q-2 3-8 3t-8-3z" fill="#ff8aa0" />
        <ellipse cx="12" cy="29" rx="2.4" ry="1.5" fill="#ff9db5" opacity=".6" />
        <ellipse cx="36" cy="29" rx="2.4" ry="1.5" fill="#ff9db5" opacity=".6" />
        <circle cx="21.5" cy="25.2" r=".9" fill="#3b8a32" />
        <circle cx="26.5" cy="25.2" r=".9" fill="#3b8a32" />
      </g>
    ),
  },
  {
    // Pirate: bold and cheeky
    name: "Pirate",
    a: "#ffd0c2",
    b: "#e8644f",
    art: (
      <g>
        <path d="M24 12c8 0 13 5 13 12.4 0 8-5.4 13.6-13 13.6s-13-5.600-13-13.600C11 17 16 12 24 12z" fill="#f2c39b" />
        <path d="M10.4 18.6C12 9 36 9 37.600 18.600c-6-3.200-21.200-3.200-27.200 0z" fill="#d93a3a" />
        <path d="M37 17l5 3-5.6.4z" fill="#b92c2c" />
        <circle cx="19" cy="14" r=".9" fill="#fff" opacity=".8" />
        <circle cx="25" cy="12.4" r=".9" fill="#fff" opacity=".8" />
        <circle cx="30.500" cy="14.200" r=".9" fill="#fff" opacity=".8" />
        <path d="M11 20l25 9" stroke="#2a1d1d" strokeWidth="1.2" />
        <ellipse cx="29.500" cy="25.200" rx="4" ry="3.400" fill="#2a1d1d" />
        <ellipse cx="18.800" cy="24.200" rx="2" ry="2.400" fill={INK} />
        <circle cx="19.400" cy="23.400" r=".7" fill="#fff" />
        <path d="M14.400 20.800q3-1.800 6 .200" stroke="#6a3d22" strokeWidth="1.600" fill="none" strokeLinecap="round" />
        <path d="M17 31q7 6 14-.5" stroke={INK} strokeWidth="1.600" fill="none" strokeLinecap="round" />
        <path d="M21 32.400l1.200 2.200 1.200-1.800z" fill="#fff" />
        <path d="M13.500 31.500q10.500 9.500 21 0q-1.500 9-10.500 9t-10.500-9z" fill="#6b3b1d" opacity=".9" />
        <path d="M17 31q7 6 14-.5q-2.500 6-7 6t-7-5.500z" fill="#f2c39b" />
        <path d="M17.500 31.300q6.500 5.200 13 0" stroke={INK} strokeWidth="1.500" fill="none" strokeLinecap="round" />
        <circle cx="12.200" cy="29" r="1.500" fill="#ffd54a" />
      </g>
    ),
  },
  {
    // Wizard: wise and a bit mysterious
    name: "Wizard",
    a: "#c9b8ff",
    b: "#5b3fd0",
    art: (
      <g>
        <path d="M24 3l9 17H15z" fill="#3b2b86" />
        <path d="M12 21q12-5.500 24 0l-1 3q-11-4.500-22 0z" fill="#4a37a8" />
        <path d="M18 14l1.600-3.200M26 9l-1.800 4.600" stroke="#ffd54a" strokeWidth="1.200" strokeLinecap="round" />
        <path d="M27.500 12l.8 1.800 1.800.8-1.800.8-.8 1.800-.8-1.800-1.800-.8 1.800-.8z" fill="#ffd54a" />
        <path d="M14 23h20v6c0 7-4.500 11-10 11s-10-4-10-11z" fill="#f2c39b" />
        <path d="M14 27c0 12 4 18 10 18s10-6 10-18c-1.500 5-4 7-10 7s-8.500-2-10-7z" fill="#eef0f6" />
        <path d="M19 33q5 3 10 0q-2 5-5 5t-5-5z" fill="#d8dbe8" />
        <path d="M16.800 25.800q1.800-1.600 3.600 0M27.600 25.800q1.800-1.600 3.600 0" stroke={INK} strokeWidth="1.600" fill="none" strokeLinecap="round" />
        <path d="M17.500 24.200l3-.8M27.500 23.400l3 .8" stroke="#eef0f6" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="24" cy="29.200" rx="2.200" ry="1.700" fill="#e0a77c" />
      </g>
    ),
  },
];

export const AVATAR_NAMES = GLYPHS.map((g) => g.name);

/** Built-in SVG avatar (number) or an image URL (imported comments). Always round. */
export default function Avatar({ value, size = 48 }: { value: number | string; size?: number }) {
  const id = useId();
  if (typeof value === "string") {
    // eslint-disable-next-line @next/next/no-img-element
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
      <circle cx="24" cy="24" r="23.2" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.2" />
    </svg>
  );
}
