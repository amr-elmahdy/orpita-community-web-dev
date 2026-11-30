/** Thousands-separated number for stats and ratings (always Latin digits). */
export const formatNumber = (n: number) => n.toLocaleString("en-US");

/** Reads a Firestore numeric field, defaulting anything unexpected to 0. */
export const asNumber = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : 0);
