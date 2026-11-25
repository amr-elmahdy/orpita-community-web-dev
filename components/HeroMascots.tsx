"use client";

import { useEffect, useRef } from "react";
import { createHeroMascots } from "@/lib/mascot/createHeroMascots";

/** Two voxel mascots in the hero gutters. Desktop only, no mascots in the phone hero. */
export default function HeroMascots() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !matchMedia("(min-width:900px)").matches) return;
    try {
      return createHeroMascots(host);
    } catch (error) {
      console.warn("Mascots unavailable", error);
    }
  }, []);

  return <div aria-hidden="true" id="hero12-mascots" ref={hostRef} />;
}
