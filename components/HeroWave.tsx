"use client";

import { useEffect, useRef, useState } from "react";
import { createWave } from "@/lib/wave/createWave";

/** Full-hero dotted wave. The page and its static background show first, the wave fades in once ready. */
export default function HeroWave() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      const wave = createWave(host, { onReady: () => setLoaded(true) });
      return () => wave.destroy();
    } catch (error) {
      console.warn("Wave unavailable", error);
    }
  }, []);

  return (
    <div
      aria-hidden="true"
      id="hero10-wave"
      ref={hostRef}
      className={loaded ? "wave-loaded" : undefined}
    />
  );
}
