/**
 * Seasons of Orpita Community, as the Seasons page shows them.
 *
 * A season is one run of the community: the committees train, then the team takes the work into
 * jams. The dates below come from public sources only:
 * - Season 1: founding in May 2025 (site and the "1 year in orbit" post), closed with the Training
 *   of Trainers certificates on 8 September 2025 (Orpita's public LinkedIn post).
 * - Season 2: the call for members opened on 1 February 2026 (Orpita's and Amr's public LinkedIn
 *   posts), closed with the best-members post on 4 November 2026.
 * - Season 3: starts 15 January 2027 (Amr, 28 Nov 2026; also on the Join page countdown).
 *
 * Months are shown, not exact days, because the public posts give the call and the closing, not a
 * "season begins" announcement. Counts are the ones already published on the site; nothing is estimated.
 */

export type SeasonState = "closed" | "upcoming";

export interface SeasonGame {
  /** Slug in content/index.ts, so the card links to the game page. */
  slug: string;
  /** One line on what the game was made for. */
  note: string;
}

export interface SeasonJam {
  name: string;
  /** The entry Orpita put in, by title. */
  entry: string;
  result: string;
}

export interface SeasonPartner {
  name: string;
  note: string;
}

export interface SeasonEntry {
  number: 1 | 2 | 3;
  state: SeasonState;
  /** When the season ran, or when it starts. */
  range: string;
  /** Small chip beside the season number. */
  badge: string;
  tagline: string;
  summary: string;
  /** Extra lines for a season that has no games or jams yet. */
  notes: string[];
  games: SeasonGame[];
  jams: SeasonJam[];
  partners: SeasonPartner[];
  /** Slugs of the articles tagged with this season in content/index.ts. */
  articles: string[];
}

/** Season 3 start: 15 January 2027, 00:00 Cairo time (22:00 UTC the day before). Shared with the Join countdown. */
export const SEASON_START = Date.UTC(2027, 0, 14, 22, 0, 0);

/** Newest first: the page opens on the season people are asking about. */
export const seasons: SeasonEntry[] = [
  {
    number: 3,
    state: "upcoming",
    range: "Starts 15 January 2027",
    badge: "Next",
    tagline: "Original games join the season",
    summary:
      "Season 3 keeps what worked: committees train, then the team takes the work into jams. It adds a third step. For the first time the season also covers original Orpita games, built outside a jam deadline.",
    notes: [
      "Build beyond the jam: original Orpita games, new in Season 3.",
      "Two committees join the eight: PR and Project Management.",
      "Applications stay open all year. A late application keeps your place in line for the next season.",
    ],
    games: [],
    jams: [],
    partners: [],
    articles: [],
  },
  {
    number: 2,
    state: "closed",
    range: "Feb 2026 - Nov 2026",
    badge: "Closed",
    tagline: "Four games, four jams, three partnerships",
    summary:
      "Season 2 opened its call for members on 1 February 2026 and closed in November. The team trained inside its committees, ran its own jam as practice, then entered three jams in one year. Two collaborations and a community partnership ran alongside the games.",
    notes: [],
    games: [
      { slug: "rewind", note: "Made in the community's own mini game jam" },
      { slug: "the-last-lantern", note: "Made for GMTK Game Jam 2026" },
      { slug: "catastrophe", note: "Made for Brackeys Game Jam 2026.2" },
      { slug: "final-notice", note: "Made for the Spooktober visual novel jam" },
    ],
    jams: [
      { name: "Orpita Mini Game Jam 2026", entry: "Rewind", result: "The team's own jam, run as training before GMTK" },
      { name: "GMTK Game Jam 2026", entry: "The Last Lantern", result: "#569 of 10,000+ entries, around the top 5.5%" },
      { name: "Brackeys Game Jam 2026.2", entry: "Catastrophe", result: "Top 11% of more than 2,300 games, #46 in Visuals" },
      { name: "Spooktober VN Jam 2026", entry: "Final Notice", result: "Story top 40%, Cinematography top 42.9%, Music top 43.1%" },
    ],
    partners: [
      { name: "Paradox Team", note: "A joint game design project about space science and games" },
      { name: "FCAI-CU Game Development Club", note: "Community Partner of their Game Jam 3" },
      { name: "Reflections of Her", note: "A joint live stream on Discord" },
    ],
    articles: ["orpita-mini-game-jam-2026", "gmtk-game-jam-2026", "brackeys-game-jam-2026-2", "fcai-gd-club-jam-3"],
  },
  {
    number: 1,
    state: "closed",
    range: "May 2025 - Sep 2025",
    badge: "Closed",
    tagline: "Where it started",
    summary:
      "Orpita began in May 2025 as a volunteer team learning in the open. The first season set the shape everything since has followed: training inside a track, then a jam to put it to use. It closed with the Training of Trainers certificates in September 2025.",
    notes: [],
    games: [{ slug: "one-more-day", note: "Made in under 96 hours for GMTK Game Jam 2025" }],
    jams: [{ name: "GMTK Game Jam 2025", entry: "One More Day", result: "The community's first jam entry" }],
    partners: [],
    articles: ["orpita-joined-gmtk2025"],
  },
];
