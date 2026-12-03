import { useId } from "react";
import { starFill } from "@/lib/game-stats";
import { STAR_PATH } from "./star-path";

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
      <path d={STAR_PATH} className="gp-star-base" />
      <path d={STAR_PATH} className="gp-star-fill" clipPath={`url(#${id})`} />
      <path d={STAR_PATH} className="gp-star-line" />
    </svg>
  );
}
