import { useId } from "react";

/** Eight royal-purple avatars: a gradient disc with a white glyph. Index 0..7 is stored on the comment. */
const GLYPHS: { name: string; a: string; b: string; art: React.ReactNode }[] = [
  {
    name: "Lantern",
    a: "#7c5ce6",
    b: "#4c2fb0",
    art: (
      <g fill="#fff">
        <path d="M21 11a3 3 0 0 1 6 0v1h-6z" opacity=".9" />
        <path d="M17 14h14l2 4v11a3 3 0 0 1-3 3H18a3 3 0 0 1-3-3V18z" opacity=".95" />
        <path d="M24 19c3 3 3 6 0 9c-3-3-3-6 0-9z" fill="#7c5ce6" />
        <rect x="19" y="32" width="10" height="3" rx="1.5" opacity=".9" />
      </g>
    ),
  },
  {
    name: "Moon",
    a: "#8b6df0",
    b: "#3b2594",
    art: <path d="M29 12a13 13 0 1 0 8 21a11 11 0 0 1-8-21z" fill="#fff" />,
  },
  {
    name: "Star",
    a: "#a78bfa",
    b: "#5b3fd0",
    art: <path d="M24.00,10.00 L27.50,18.60 L36.80,19.30 L29.70,25.30 L31.90,34.40 L24.00,29.50 L16.10,34.40 L18.30,25.30 L11.20,19.30 L20.50,18.60 Z" fill="#fff" strokeLinejoin="round" stroke="#fff" strokeWidth="2" />,
  },
  {
    name: "Ghost",
    a: "#6d4ae0",
    b: "#2d1b7a",
    art: (
      <g>
        <path d="M14 38V24a10 10 0 0 1 20 0v14l-4-3-3 3-3-3-3 3-3-3z" fill="#fff" />
        <circle cx="20.5" cy="24" r="2" fill="#4c2fb0" />
        <circle cx="27.5" cy="24" r="2" fill="#4c2fb0" />
      </g>
    ),
  },
  {
    name: "Crown",
    a: "#9a7cf5",
    b: "#4a2bb8",
    art: <path d="M11 33l-1-15l9 7l5-10l5 10l9-7l-1 15z M12 36h24v3H12z" fill="#fff" />,
  },
  {
    name: "Planet",
    a: "#7457e8",
    b: "#32208a",
    art: (
      <g fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round">
        <circle cx="24" cy="24" r="8" fill="#fff" stroke="none" />
        <ellipse cx="24" cy="24" rx="15" ry="5.5" transform="rotate(-22 24 24)" />
      </g>
    ),
  },
  {
    name: "Gem",
    a: "#b39dfb",
    b: "#5232c8",
    art: (
      <g fill="#fff">
        <path d="M15 17h18l5 7l-14 15L10 24z" opacity=".95" />
        <path d="M15 17l9 22M33 17l-9 22M10 24h28" stroke="#6d4ae0" strokeWidth="1.4" fill="none" />
      </g>
    ),
  },
  {
    name: "Wheat",
    a: "#8160ec",
    b: "#3a2399",
    art: (
      <g fill="#fff">
        <path d="M24 38V16" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M24 12c3 2 3 5 0 7c-3-2-3-5 0-7z" />
        <path d="M24 20c-5-1-7-4-6-7c4 0 6 3 6 7z" />
        <path d="M24 20c5-1 7-4 6-7c-4 0-6 3-6 7z" />
        <path d="M24 28c-5-1-7-4-6-7c4 0 6 3 6 7z" />
        <path d="M24 28c5-1 7-4 6-7c-4 0-6 3-6 7z" />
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
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g.a} />
          <stop offset="1" stopColor={g.b} />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#${id})`} />
      <circle cx="24" cy="24" r="23" fill="none" stroke="#fff" strokeOpacity=".22" />
      {g.art}
    </svg>
  );
}
