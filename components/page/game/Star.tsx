import { useId } from "react";
import { starFill } from "@/lib/game-stats";

const STAR = "M12.00,2.70 L14.53,9.42 L21.70,9.75 L16.09,14.23 L18.00,21.15 L12.00,17.20 L6.00,21.15 L7.91,14.23 L2.30,9.75 L9.47,9.42 Z";

/** Outlined star filled from the left in proportion to a rating out of 5. */
export default function Star({ value, size = 28 }: { value: number; size?: number }) {
  const id = useId();
  return (
    <svg className="gp-star" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <rect x="0" y={22.1 - (20.3 * starFill(value)) / 100} width="24" height="24" />
        </clipPath>
      </defs>
      <path d={STAR} className="gp-star-base" />
      <path d={STAR} className="gp-star-fill" clipPath={`url(#${id})`} />
      <path d={STAR} className="gp-star-line" />
    </svg>
  );
}
