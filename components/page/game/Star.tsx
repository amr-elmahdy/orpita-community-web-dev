import { useId } from "react";
import { starFill } from "@/lib/game-stats";

const STAR = "M12.00,3.60 L14.70,9.18 L20.84,10.03 L16.37,14.32 L17.47,20.42 L12.00,17.50 L6.53,20.42 L7.63,14.32 L3.16,10.03 L9.30,9.18 Z";

/** Outlined star filled from the bottom in proportion to a rating out of 5. */
export default function Star({ value, size = 28 }: { value: number; size?: number }) {
  const id = useId();
  return (
    <svg className="gp-star" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x="0" y={21.4 - (18.6 * starFill(value)) / 100} width="24" height="24" />
        </clipPath>
      </defs>
      <path d={STAR} className="gp-star-base" />
      <path d={STAR} className="gp-star-fill" clipPath={`url(#${id})`} />
      <path d={STAR} className="gp-star-line" />
    </svg>
  );
}
