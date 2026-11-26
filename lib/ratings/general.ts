/**
 * General (non-jam) ratings. Every game is rated in the same five categories by players.
 * Data comes from Firebase (lib/ratings/firebase.ts) when NEXT_PUBLIC_FIREBASE_* is set at build time; otherwise the tab shows an empty state.
 */
export interface GeneralCategory {
  key: "fun" | "gameplay" | "creativity" | "audio" | "visuals";
  label: string;
}

export const GENERAL_CATEGORIES: GeneralCategory[] = [
  { key: "fun", label: "Fun" },
  { key: "gameplay", label: "Gameplay" },
  { key: "creativity", label: "Creativity" },
  { key: "audio", label: "Audio" },
  { key: "visuals", label: "Visuals" },
];

export interface GeneralRatings {
  /** Number of players who rated. */
  count: number;
  /** Average out of 5 per category key. */
  averages: Partial<Record<GeneralCategory["key"], number>>;
}

/** One visitor's rating: 1 to 5 in every category. */
export type NewRating = Record<GeneralCategory["key"], number>;

export interface RatingsSource {
  /** Aggregated ratings for a game, or null when nobody has rated it yet. */
  get(slug: string): Promise<GeneralRatings | null>;
  /** True when this visitor already rated the game. */
  hasRated(slug: string): Promise<boolean>;
  /** Save this visitor's rating and update the aggregate. Rejects when already rated or not allowed. */
  submit(slug: string, rating: NewRating): Promise<void>;
}

/** True when the Firebase web config was provided at build time. Without it the tab shows its empty state and no form. */
export const ratingsConfigured = Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID && process.env.NEXT_PUBLIC_FIREBASE_API_KEY);

let source: RatingsSource | null = null;

/** Override the source (tests, or another backend). */
export const setRatingsSource = (s: RatingsSource | null) => {
  source = s;
};

async function getSource(): Promise<RatingsSource | null> {
  if (source) return source;
  if (!ratingsConfigured) return null;
  source = (await import("./firebase")).firebaseSource;
  return source;
}

export async function loadGeneralRatings(slug: string): Promise<GeneralRatings | null> {
  try {
    return (await (await getSource())?.get(slug)) ?? null;
  } catch {
    return null;
  }
}

export async function hasRatedGeneral(slug: string): Promise<boolean> {
  try {
    return (await (await getSource())?.hasRated(slug)) ?? false;
  } catch {
    return false;
  }
}

export async function submitGeneralRating(slug: string, rating: NewRating): Promise<void> {
  const s = await getSource();
  if (!s) throw new Error("not-configured");
  await s.submit(slug, rating);
}
