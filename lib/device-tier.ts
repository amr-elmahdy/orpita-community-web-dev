/**
 * Which tier of motion this device gets. Read once, at the start, from signals the browser gives
 * for free. Anything 900px wide or more is always the full tier: desktop and tablet keep every
 * pixel they have today, and this switch only exists for phones that cannot hold the frame.
 *
 * Force a tier for testing with ?tier=low or ?tier=full.
 */
export type DeviceTier = "full" | "low";

let decided: DeviceTier | null = null;

export function deviceTier(): DeviceTier {
  if (decided) return decided;
  const forced = new URLSearchParams(window.location.search).get("tier");
  if (forced === "low" || forced === "full") return (decided = forced);
  if (window.innerWidth >= 900) return (decided = "full");
  const cores = navigator.hardwareConcurrency ?? 8;
  const connection = (navigator as { connection?: { saveData?: boolean } }).connection;
  const saveData = connection?.saveData === true;
  const dpr = window.devicePixelRatio || 1;
  /* A phone with four cores, a phone asking to save data, or a very dense small screen is the
     class that was killing other apps while the page scrolled. */
  const low = saveData || cores <= 4 || (cores <= 6 && dpr >= 2.5);
  return (decided = low ? "low" : "full");
}

export const isLowTier = (): boolean => deviceTier() === "low";
