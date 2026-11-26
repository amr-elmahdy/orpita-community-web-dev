import { useId } from "react";

const R = 42;
const LEAVES = 12;
const leaf = (len: number, w: number) => `M0 0C${w} ${-len * 0.3} ${w} ${-len * 0.78} 0 ${-len}C${-w} ${-len * 0.78} ${-w} ${-len * 0.3} 0 0Z`;

/** Two mirrored wheat sprays with berries, a ribbon and a glowing disc. Drawn in code so it scales cleanly and takes the theme colours. */
export default function Wreath({ children }: { children: React.ReactNode }) {
  const id = useId();
  const pt = (t: number) => [60 - R * Math.sin(t), 60 + R * Math.cos(t)] as const;
  const spray = (flip: boolean) => {
    const t0 = 0.32;
    const t1 = 2.72;
    const out: React.ReactNode[] = [];
    const stem: string[] = [];
    for (let k = 0; k <= 28; k++) stem.push(pt(t0 + ((t1 - t0) * k) / 28).join(","));
    out.push(<polyline key="stem" points={stem.join(" ")} fill="none" stroke={`url(#${id}g)`} strokeWidth="1.5" strokeLinecap="round" />);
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
    [0.2, 0.5, 0.8].forEach((f, n) => {
      const [bx, by] = pt(t0 + (t1 - t0) * f);
      out.push(<circle key={`b${n}`} cx={bx + 5.2} cy={by + (n - 1) * 0.5} r="1.7" fill="#fff" opacity=".85" />);
    });
    return (
      <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined} fill={`url(#${id}g)`}>
        {out}
      </g>
    );
  };
  return (
    <div className="gp-wreath">
      <svg viewBox="0 0 120 124" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}g`} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--v3)" />
            <stop offset="0.55" stopColor="var(--v5)" />
            <stop offset="1" stopColor="#f4ecff" />
          </linearGradient>
          <radialGradient id={`${id}d`} cx="50%" cy="45%" r="55%">
            <stop offset="0" stopColor="#c4b5fd" stopOpacity=".34" />
            <stop offset="1" stopColor="#7c3aed" stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle cx="60" cy="60" r="36" fill={`url(#${id}d)`} />
        <circle cx="60" cy="60" r="33" fill="none" stroke="#c4b5fd" strokeOpacity=".28" strokeWidth=".8" />
        {spray(false)}
        {spray(true)}
        <g fill="none" stroke={`url(#${id}g)`} strokeWidth="1.6" strokeLinecap="round">
          <path d="M60 103C54 108 48 116 42 120" />
          <path d="M60 103C66 108 72 116 78 120" />
        </g>
        <circle cx="60" cy="103" r="3" fill="#f4ecff" />
      </svg>
      <div className="gp-wreath-inner">{children}</div>
    </div>
  );
}
