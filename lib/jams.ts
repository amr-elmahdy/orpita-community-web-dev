/** The jam each game was made for, with the jam's own logo (taken from its itch.io page). Rewind has no ranked results, so it is listed here and not on the game entry. */
export interface JamBadge {
  name: string;
  logo: string;
  width: number;
  height: number;
}

const JAMS: Record<string, JamBadge> = {
  "one-more-day": { name: "GMTK Game Jam 2025", logo: "/images/jams/gmtk-2025.webp", width: 166, height: 132 },
  catastrophe: { name: "Brackeys Game Jam 2026.2", logo: "/images/jams/brackeys-2026-2.webp", width: 168, height: 132 },
  rewind: { name: "Orpita Mini Game Jam 2026", logo: "/images/jams/orpita.webp", width: 135, height: 132 },
  "final-notice": { name: "Spooktober 8th Annual Visual Novel Jam", logo: "/images/jams/spooktober-2026.webp", width: 235, height: 132 },
  "the-last-lantern": { name: "GMTK Game Jam 2026", logo: "/images/jams/gmtk-2026.webp", width: 166, height: 132 },
};

export const jamBadgeOf = (slug: string): JamBadge | null => JAMS[slug] ?? null;
