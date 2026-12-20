"use client";

/* Client boundary on purpose: every badge already renders inside client components, and
   keeping the sprite on the client side of the boundary stops Next from serialising the
   whole symbol a second time into the RSC flight payload of server-rendered pages (Join). */
const RADIUS = 42;
const LEAVES = 12;
/** Sparkle positions on the sprays: x, y, scale, twinkle delay (s). */
const SPARKS: [number, number, number, number][] = [
  [24, 42, 0.9, 0], [96, 40, 0.8, 0.6], [17, 66, 0.6, 1.1], [103, 70, 0.7, 0.3], [30, 92, 0.7, 1.5], [90, 94, 0.9, 0.9],
  [44, 20, 0.6, 1.8], [78, 18, 0.7, 0.4], [60, 11, 0.55, 1.3], [12, 50, 0.5, 2.1], [108, 52, 0.55, 1.7],
];
const leaf = (len: number, w: number) => `M0 0C${w} ${-len * 0.3} ${w} ${-len * 0.78} 0 ${-len}C${-w} ${-len * 0.78} ${-w} ${-len * 0.3} 0 0Z`;

/** Fixed ids: the artwork is defined once per page (see WreathSprite) and every badge
    references it, instead of inlining ~26KB of paths per badge. */
const ART_ID = "gp-wreath-art";
const GRAD_ID = "gp-wreath-gradient";

const pt = (t: number) => [60 - RADIUS * Math.sin(t), 60 + RADIUS * Math.cos(t)] as const;

function spray(flip: boolean) {
  const t0 = 0.32;
  const t1 = 2.72;
  const out: React.ReactNode[] = [];
  const stem: string[] = [];
  for (let k = 0; k <= 28; k++) stem.push(pt(t0 + ((t1 - t0) * k) / 28).join(","));
  out.push(<polyline key="stem" points={stem.join(" ")} fill="none" stroke={`url(#${GRAD_ID})`} strokeWidth="1.5" strokeLinecap="round" />);
  for (let i = 0; i < LEAVES; i++) {
    const t = t0 + ((t1 - 0.2 - t0) * i) / (LEAVES - 1);
    const [x, y] = pt(t);
    const base = (Math.atan2(-Math.sin(t), -Math.cos(t)) * 180) / Math.PI + 90; // growth direction along the stem, 0 = up
    const size = 8.5 + (i / (LEAVES - 1)) * 2.5;
    // Back row (wide, dim), then front row.
    out.push(
      <path key={`ob${i}`} d={leaf(size * 1.05, 3.4)} transform={`translate(${x} ${y}) rotate(${base + 52})`} opacity=".5" />,
      <path key={`ib${i}`} d={leaf(size * 0.95, 3.1)} transform={`translate(${x} ${y}) rotate(${base - 52})`} opacity=".5" />,
      <path key={`of${i}`} d={leaf(size, 3.4)} transform={`translate(${x} ${y}) rotate(${base + 30})`} />,
      <path key={`if${i}`} d={leaf(size * 0.9, 3)} transform={`translate(${x} ${y}) rotate(${base - 30})`} />,
    );
  }
  const [tx, ty] = pt(t1);
  out.push(<path key="tip" d={leaf(11, 3.4)} transform={`translate(${tx} ${ty}) rotate(${(Math.atan2(-Math.sin(t1), -Math.cos(t1)) * 180) / Math.PI + 90})`} />);
  return (
    <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined} fill={`url(#${GRAD_ID})`}>
      {out}
    </g>
  );
}

/**
 * The wreath artwork as one <symbol> definition. Render exactly once on any page that
 * shows a Wreath badge (Records and GamesFeatured do this for their pages); badges then
 * draw it with <use>. The sparkles stay in each badge, not in the symbol, because their
 * CSS is context-dependent (.gm-rank stills them, record cards speed them up on hover)
 * and document selectors do not reach inside a <use> shadow tree.
 */
export function WreathSprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={GRAD_ID} x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="var(--v3)" />
          <stop offset="0.55" stopColor="var(--v5)" />
          <stop offset="1" stopColor="#f4ecff" />
        </linearGradient>
        <symbol id={ART_ID} viewBox="0 0 120 124">
          {spray(false)}
          {spray(true)}
          <g fill={`url(#${GRAD_ID})`} stroke="#f4ecff" strokeOpacity=".35" strokeWidth=".5" strokeLinejoin="round">
            <path d="M59 105C54 111 47 118 42 121L48 119.5L47 124.5C52 120 57 113 60.5 107Z" />
            <path d="M61 105C66 111 73 118 78 121L72 119.5L73 124.5C68 120 63 113 59.5 107Z" />
            <path d="M60 105C52 96 41 97 42 104C43 110 53 109 60 105Z" />
            <path d="M60 105C68 96 79 97 78 104C77 110 67 109 60 105Z" />
            <rect x="56.8" y="101.6" width="6.4" height="6.2" rx="2.4" />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

/** Two mirrored wheat sprays with berries, a ribbon and a glowing disc. Drawn in code so it scales cleanly and takes the theme colours. */
export default function Wreath({ children }: { children: React.ReactNode }) {
  return (
    <div className="gp-wreath">
      <svg viewBox="0 0 120 124" aria-hidden="true">
        <use href={`#${ART_ID}`} />
        {SPARKS.map(([x, y, sc, d], i) => (
          <g key={i} transform={`translate(${x} ${y}) scale(${sc * 1.7})`}>
            <path className="gp-spark" d="M0-4C.5-1 1-.5 4 0C1 .5.5 1 0 4C-.5 1-1 .5-4 0C-1-.5-.5-1 0-4Z" style={{ animationDelay: `${d}s` }} fill="#fff" />
          </g>
        ))}
      </svg>
      <div className="gp-wreath-inner">{children}</div>
    </div>
  );
}
