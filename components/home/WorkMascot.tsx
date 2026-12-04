"use client";

/** Client-side 3D mascot shown in the work-cycle section (scene lives in lib/mascot). */

import { useEffect, useRef } from "react";

export default function WorkMascot() {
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
      .catch((error) => { if (process.env.NODE_ENV !== 'production') console.warn("Mascot unavailable", error); });
    return () => {
      cancelled = true;
      if (dispose) dispose();
    };
  }, []);

  return <div aria-hidden="true" className="work-mini-mascot" ref={hostRef} />;
}
