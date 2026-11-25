"use client";

import { useEffect, useRef } from "react";
import { createWorkMascot } from "@/lib/mascot/createWorkMascot";

export default function WorkMascot() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      return createWorkMascot(host);
    } catch (error) {
      console.warn("Mascot unavailable", error);
    }
  }, []);

  return <div aria-hidden="true" className="work-mini-mascot" ref={hostRef} />;
}
