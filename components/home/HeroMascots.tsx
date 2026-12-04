"use client";

import { useEffect, useRef } from "react";

/** Two voxel mascots in the hero gutters. Desktop only, no mascots in the phone hero. */
export default function HeroMascots() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !matchMedia("(min-width:900px)").matches) return;
    let dispose: (() => void) | void;
    let cancelled = false;
    import("@/lib/mascot/createHeroMascots")
      .then(({ createHeroMascots }) => {
        if (!cancelled) dispose = createHeroMascots(host);
      })
      .catch((error) => { if (process.env.NODE_ENV !== 'production') console.warn("Mascots unavailable", error); });
    return () => {
      cancelled = true;
      if (dispose) dispose();
    };
  }, []);

  return <div aria-hidden="true" id="hero12-mascots" ref={hostRef} />;
}
