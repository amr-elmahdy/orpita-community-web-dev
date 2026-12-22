"use client";

/** The same Orpita voxel mascot and materials used by Home's hero, rendered once for Join. */
import { useEffect, useRef } from "react";

export default function SeasonsMascot() {
  const hostRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let dispose: (() => void) | void;
    let cancelled = false;
    import("@/lib/mascot/createWorkMascot")
      .then(({ createWorkMascot }) => {
        if (!cancelled) dispose = createWorkMascot(host);
      })
      .catch((error) => { if (process.env.NODE_ENV !== "production") console.warn("Join mascot unavailable", error); });
    return () => {
      cancelled = true;
      if (dispose) dispose();
    };
  }, []);
  return <div aria-hidden="true" className="jn-mascot" ref={hostRef} />;
}
