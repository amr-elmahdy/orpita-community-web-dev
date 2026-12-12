"use client";

import { useEffect, useRef, useState } from "react";

/** Full-hero dotted wave. The page and its static background show first, the wave fades in once ready. */
export default function HeroWave({ className }: { className?: string } = {}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let wave: { destroy: () => void } | undefined;
    let cancelled = false;
    // Three.js loads after first paint so it stays out of the first-load bundle.
    import("@/lib/wave/createWave")
      .then(({ createWave }) => {
        if (!cancelled) wave = createWave(host, { onReady: () => setLoaded(true) });
      })
      .catch((error) => { if (process.env.NODE_ENV !== 'production') console.warn("Wave unavailable", error); });
    return () => {
      cancelled = true;
      wave?.destroy();
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      id="hero10-wave"
      ref={hostRef}
      className={[loaded ? "wave-loaded" : "", className ?? ""].filter(Boolean).join(" ") || undefined}
    />
  );
}
