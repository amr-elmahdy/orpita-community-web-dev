"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * The roles rail in the join section. Its right edge fades only while it has
 * more to scroll; the class is the one the identity script used to toggle.
 */
export default function RolesRail({ children }: { children: ReactNode }) {
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const update = () => {
      const scrollable = rail.scrollWidth > rail.clientWidth + 2;
      const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
      rail.classList.toggle("orp-fade", scrollable && !atEnd);
    };
    document.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    let ticks = 0;
    const timer = setInterval(() => {
      update();
      ticks += 1;
      if (ticks > 12) clearInterval(timer);
    }, 500);
    return () => {
      document.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
      clearInterval(timer);
    };
  }, []);

  return (
    <div className="orp-roles" aria-hidden="true" ref={railRef}>
      {children}
    </div>
  );
}
