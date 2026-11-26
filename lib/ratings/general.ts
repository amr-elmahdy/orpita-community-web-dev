/**
 * General (non-jam) ratings. Every game is rated in the same five categories by players.
 * The data comes from a RatingsSource. None is connected yet, so the General tab shows an empty state.
 * To plug in Firebase: implement RatingsSource (read the aggregate for a game) and call setRatingsSource() once on the client.
 */
export interface GeneralCategory {
  key: "fun" | "story" | "creativity" | "audio" | "art";
  label: string;
  /** Hidden for games without a story. */
  needsStory?: boolean;
}

export const GENERAL_CATEGORIES: GeneralCategory[] = [
  { key: "fun", label: "Fun" },
  { key: "story", label: "Story", needsStory: true },
  { key: "creativity", label: "Creativity" },
  { key: "audio", label: "Audio" },
  { key: "art", label: "Art style" },
];

export interface GeneralRatings {
  /** Number of players who rated. */
  count: number;
  /** Average out of 5 per category key. */
  averages: Partial<Record<GeneralCategory["key"], number>>;
}

export interface RatingsSource {
  /** Aggregated ratings for a game, or null when nobody has rated it yet. */
  get(slug: string): Promise<GeneralRatings | null>;
}

let source: RatingsSource | null = null;

export const setRatingsSource = (s: RatingsSource | null) => {
  source = s;
};

export async function loadGeneralRatings(slug: string): Promise<GeneralRatings | null> {
  if (!source) return null;
  try {
    return await source.get(slug);
  } catch {
    return null;
  }
}
