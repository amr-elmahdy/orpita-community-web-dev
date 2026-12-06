"use client";

import { useEffect, useState } from "react";
import { prefersReducedMotion } from "./motion";

/**
 * The reduced-motion preference, live. Every auto-advancing carousel asks this instead of reading
 * matchMedia itself, so the answer is one implementation and it follows a change made while the
 * page is open: turn the setting on and the carousels stop without a reload.
 */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(prefersReducedMotion());
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}
