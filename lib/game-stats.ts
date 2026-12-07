/** Download size line for the quick stats. Returns null when the game has no download (browser only). */
export function sizeLabel(size: { windows?: number; android?: number } | undefined): string | null {
  const values = [size?.windows, size?.android].filter((v): v is number => typeof v === "number" && v > 0);
  if (values.length === 0) return null;
  const same = values.every((v) => v === values[0]);
  const mb = Math.round(values.reduce((a, b) => a + b, 0) / values.length);
  return `${same ? "" : "~"}${mb} MB`;
}

/** Share of the star to fill, 0 to 100, for a rating out of 5. */
export const starFill = (value: number): number => Math.max(0, Math.min(100, (value / 5) * 100));

/** Top-percent of a rank in a field of `total`, rounded to a whole number and never below 1. */
export const topPercent = (rank: number, total: number): number => Math.max(1, Math.round((rank / total) * 100));

/** A record is a jam category where the game finished in the top 20%. */
export const RECORD_LIMIT = 20;

export interface CategoryResult {
  key: string;
  rank: number;
  score: number;
}

/** Categories in the top 20%, best first, at most `max`. */
export function recordsOf(categories: CategoryResult[], entries: number, max = 3) {
  return categories
    .map((c) => ({ ...c, top: topPercent(c.rank, entries) }))
    .filter((c) => c.top <= RECORD_LIMIT)
    .sort((a, b) => a.rank - b.rank)
    .slice(0, max);
}

/** The one record a game shows in the overview: the overall rank when it made the top 20%, else its best category. `key` is null for overall. */
export interface RecordEntry {
  top: number;
  rank: number;
  /** Category key the rank belongs to, or null for the overall placing. */
  key: string | null;
}

export function bestRecord(overall: { rank: number } | undefined, categories: CategoryResult[], entries: number): RecordEntry | null {
  if (overall) {
    const top = topPercent(overall.rank, entries);
    if (top <= RECORD_LIMIT) return { top, rank: overall.rank, key: null };
  }
  const [best] = recordsOf(categories, entries, 1);
  return best ? { top: best.top, rank: best.rank, key: best.key } : null;
}
