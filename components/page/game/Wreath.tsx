import { useId } from "react";

const EARS = 11;
const R = 43;

/** Two mirrored wheat-ear sprays that frame a record. Drawn from code so it takes the theme colours and scales cleanly. */
export default function Wreath({ children }: { children: React.ReactNode }) {
  const id = useId();
  const pt = (t: number) => [60 - R * Math.sin(t), 62 + R * Math.cos(t)] as const;
  const spray = (flip: boolean) => {
    const out: React.ReactNode[] = [];
    const t0 = 0.28;
    const t1 = 2.75;
    const pts: string[] = [];
    for (let k = 0; k <= 24; k++) pts.push(pt(t0 + ((t1 - t0) * k) / 24).join(","));
    out.push(<polyline key="stem" points={pts.join(" ")} fill="none" stroke={`url(#${id})`} strokeWidth="1.6" strokeLinecap="round" />);
    const grain = (key: string, t: number, side: number, len: number) => {
      const [x, y] = pt(t);
      // Growth direction along the stem (towards the top), turned out or in by 36 degrees.
      const base = Math.atan2(-Math.sin(t), -Math.cos(t));
      const a = base + side * 0.63;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      const cx = x + dx * len;
      const cy = y + dy * len;
      const rot = (Math.atan2(dx, -dy) * 180) / Math.PI;
      out.push(<ellipse key={key} cx={cx} cy={cy} rx={len * 0.36} ry={len} transform={`rotate(${rot} ${cx} ${cy})`} />);
    };
    for (let i = 0; i < EARS; i++) {
      const t = t0 + ((t1 - 0.25 - t0) * i) / (EARS - 1);
      const len = 5.2 + (i / (EARS - 1)) * 1.8;
      grain(`o${i}`, t, 1, len);
      grain(`i${i}`, t, -1, len * 0.92);
    }
    grain("tip", t1, 0, 6.5);
    return (
      <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined} fill={`url(#${id})`}>
        {out}
      </g>
    );
  };
  return (
    <div className="gp-wreath">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor="var(--v3)" />
            <stop offset="1" stopColor="var(--v5)" />
          </linearGradient>
        </defs>
        {spray(false)}
        {spray(true)}
      </svg>
      <div className="gp-wreath-inner">{children}</div>
    </div>
  );
}
