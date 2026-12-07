import type { ReactNode } from "react";

/**
 * One frame for the line icons: the 24 viewBox, the currentColor stroke and the round joins they
 * all share. The attribute order here is the order the adopted call sites already render, so the
 * built markup does not change; a usage that renders a different order keeps its own svg.
 */
export default function Icon({ strokeWidth = 1.5, children }: { strokeWidth?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      viewBox="0 0 24 24"
    >
      {children}
    </svg>
  );
}
