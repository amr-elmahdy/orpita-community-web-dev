export interface Game {
  slug: string;
  title: string;
  jam: string;
  image: string;
  brief: string;
  lead: string;
  url: string;
  story: string | null;
  published: string;
  platforms: ("Browser" | "Windows" | "Android")[];
  results: [string, number, number][];
  gameId: number;
  playCount: number;
  rating: { value: number; count: number } | null;
  kind: string;
  emptyJamNote: string;
}

export const games: Game[] = [
  {
    slug: "final-notice",
    title: "Final Notice",
    jam: "Spooktober VN Jam 2026",
    image: "/images/games/final-notice.webp",
    brief: "A quiet story, told one conversation at a time.",
    lead: "A quiet visual novel about people and kindness.",
    url: "https://orpita-studio.web.app/en/games/final-notice/",
    story: null,
    published: "2 Oct 2026",
    platforms: ["Browser"],
    results: [],
    gameId: 5081870,
    playCount: 12,
    rating: null,
    kind: "Visual novel",
    emptyJamNote: "A visual novel jam entry.",
  },
  {
    slug: "catastrophe",
    title: "Catastrophe",
    jam: "Brackeys Game Jam 2026.2",
    image: "/images/games/catastrophe.webp",
    brief: "A cursed casino. Nine lives on the table.",
    lead: "Play your cards against the Reaper in a cursed casino where your senses can betray you.",
    url: "https://orpita-studio.web.app/en/games/catastrophe/",
    story: "https://orpita-studio.web.app/en/news/brackeys-game-jam-2026-2/",
    published: "30 Aug 2026",
    platforms: ["Browser", "Windows"],
    results: [
      ["Visuals", 46, 2237],
      ["Audio", 145, 2237],
      ["Innovation", 378, 2237],
    ],
    gameId: 4950365,
    playCount: 143,
    rating: { value: 3.5979622641509437, count: 53 },
    kind: "Card game",
    emptyJamNote: "A visual novel jam entry.",
  },
  {
    slug: "the-last-lantern",
    title: "The Last Lantern",
    jam: "GMTK Game Jam 2026",
    image: "/images/games/the-last-lantern.webp",
    brief: "Keep the light alive. Find a way out.",
    lead: "Search a haunted mansion and keep a twenty-second lantern burning long enough to escape.",
    url: "https://orpita-studio.web.app/en/games/the-last-lantern/",
    story: "https://orpita-studio.web.app/en/news/gmtk-game-jam-2026/",
    published: "26 Jul 2026",
    platforms: ["Browser"],
    results: [
      ["Narrative", 312, 10514],
      ["Audio", 656, 10514],
      ["Artwork", 832, 10514],
    ],
    gameId: 4821363,
    playCount: 257,
    rating: { value: 3.8019452631578945, count: 95 },
    kind: "Horror exploration",
    emptyJamNote: "A visual novel jam entry.",
  },
  {
    slug: "rewind",
    title: "Rewind",
    jam: "Orpita Mini Game Jam",
    image: "/images/games/rewind.webp",
    brief: "A retro adventure inside a corrupted computer.",
    lead: "Jump through a corrupted computer, battle viruses and find your way back to the real world.",
    url: "https://orpita-studio.web.app/en/games/rewind/",
    story: "https://orpita-studio.web.app/en/news/orpita-mini-game-jam-2026/",
    published: "16 Jul 2026",
    platforms: ["Browser"],
    results: [],
    gameId: 4784427,
    playCount: 61,
    rating: { value: 5, count: 1 },
    kind: "Retro platformer",
    emptyJamNote: "A community training jam.",
  },
  {
    slug: "one-more-day",
    title: "One More Day",
    jam: "GMTK Game Jam 2025",
    image: "/images/games/one-more-day.webp",
    brief: "A hospital shift becomes a race against time.",
    lead: "Become Dr. Zain and explore a hospital as an ordinary shift becomes a race against time.",
    url: "https://orpita-studio.web.app/en/games/one-more-day/",
    story: "https://orpita-studio.web.app/en/news/orpita-joined-gmtk2025/",
    published: "2 Aug 2025",
    platforms: ["Windows", "Android"],
    results: [["Narrative", 1694, 9513]],
    gameId: 3775315,
    playCount: 91,
    rating: { value: 5, count: 1 },
    kind: "Narrative adventure",
    emptyJamNote: "A visual novel jam entry.",
  },
];
