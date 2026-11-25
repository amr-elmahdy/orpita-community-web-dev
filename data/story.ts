export interface Milestone {
  date: string;
  title: string;
  href: string;
  text: string;
  cta: string;
  poster: boolean;
  image?: string;
  alt: string;
  art?: boolean;
}

export interface NewsItem {
  date: string;
  title: string;
  text: string;
  href: string;
  image?: string;
  alt?: string;
  art?: boolean;
}

export const milestones: Milestone[] = [
  {
    date: "May 2025",
    title: "Orpita begins",
    href: "https://orpita-studio.web.app/en/news/one-year-in-orbit/",
    text: "A community starts with a shared idea: learn by making games.",
    cta: "Read the article",
    poster: true,
    image: "/images/story/original-orpita-introduction-poster.webp",
    alt: "Original Orpita introduction poster",
  },
  {
    date: "Aug 2025",
    title: "One More Day",
    href: "https://orpita-studio.web.app/en/news/orpita-joined-gmtk2025/",
    text: "Our first GMTK entry, made in under 96 hours.",
    cta: "Read the article",
    poster: false,
    image: "/images/games/one-more-day.webp",
    alt: "One More Day",
  },
  {
    date: "Sep 2025",
    title: "Season 1 comes to a close",
    href: "https://orpita-studio.web.app/en/news/end-of-season-1/",
    text: "One game and the foundations for what comes next.",
    cta: "Read the article",
    poster: true,
    image: "/images/story/season-1-training-certificates-poster.webp",
    alt: "Season 1 training certificates poster",
  },
  {
    date: "Feb 2026",
    title: "New people, new possibilities",
    href: "https://orpita-studio.web.app/en/news/season-2-new-members/",
    text: "Applications open for a new season of making together.",
    cta: "Read the article",
    poster: true,
    image: "/images/story/orpita-recruitment-announcement.webp",
    alt: "Orpita recruitment announcement",
  },
  {
    date: "May 2026",
    title: "One year in orbit",
    href: "https://orpita-studio.web.app/en/news/one-year-in-orbit/",
    text: "A year of learning and building, step by step.",
    cta: "Read the article",
    poster: false,
    image: "/images/story/one-year-in-orbit.webp",
    alt: "One year in orbit",
  },
  {
    date: "Jul 2026",
    title: "Orpita x Paradox",
    href: "https://orpita-studio.web.app/en/news/orpita-x-paradox/",
    text: "A public collaboration connecting space science and game development.",
    cta: "Read the article",
    poster: false,
    image: "/images/story/orpita-x-paradox.webp",
    alt: "Orpita x Paradox",
  },
  {
    date: "Jul 2026",
    title: "Practice becomes Rewind",
    href: "https://orpita-studio.web.app/en/news/orpita-mini-game-jam-2026/",
    text: "Our internal Mini Game Jam turns training into a shared game.",
    cta: "Read the article",
    poster: false,
    image: "/images/games/rewind.webp",
    alt: "Practice becomes Rewind",
  },
  {
    date: "Jul 2026",
    title: "The Last Lantern",
    href: "https://orpita-studio.web.app/en/games/the-last-lantern/",
    text: "A new game built for GMTK Game Jam 2026.",
    cta: "Explore the game",
    poster: false,
    image: "/images/games/the-last-lantern.webp",
    alt: "The Last Lantern",
  },
  {
    date: "Aug 2026",
    title: "FCAI GD Club Jam 3",
    href: "https://orpita-studio.web.app/en/news/fcai-gd-club-jam-3/",
    text: "Orpita is a Community Partner of FCAI GD Club Jam 3.",
    cta: "Read the article",
    poster: false,
    image: "/images/story/a-community-partnership.webp",
    alt: "A community partnership",
  },
  {
    date: "Aug 2026",
    title: "Catastrophe",
    href: "https://orpita-studio.web.app/en/news/brackeys-game-jam-2026-2/",
    text: "A cursed casino card game for Brackeys Game Jam 2026.2.",
    cta: "Read the article",
    poster: false,
    image: "/images/games/catastrophe.webp",
    alt: "Catastrophe",
  },
  {
    date: "Oct 2026",
    title: "Final Notice",
    href: "https://orpita-studio.web.app/en/games/final-notice/",
    text: "A visual novel published after the Spooktober jam.",
    cta: "Explore the game",
    poster: false,
    image: "/images/games/final-notice.webp",
    alt: "Final Notice",
  },
  {
    date: "End of Season 2",
    title: "Made together. Remembered together.",
    href: "https://orpita-studio.web.app/en/news/season-2-best-members/",
    text: "We close this chapter by recognising the people behind it.",
    cta: "Read the article",
    poster: false,
    art: true,
    alt: "Designed Orpita archive cover, not an event photograph",
  },
];

export const nextChapter = {
  label: "Next chapter",
  title: "Season 3",
  text: "Original Orpita games join the season cycle.",
  tag: "Upcoming",
};

export const news: NewsItem[] = [
  {
    date: "Nov 2026",
    title: "Season 2: Our Best Members",
    text: "Recognising the people who helped make the season.",
    href: "https://orpita-studio.web.app/en/news/season-2-best-members/",
    art: true,
  },
  {
    date: "Oct 2026",
    title: "Catastrophe at Brackeys",
    text: "The story behind our cursed casino game.",
    href: "https://orpita-studio.web.app/en/news/brackeys-game-jam-2026-2/",
    image: "/images/games/catastrophe.webp",
    alt: "Catastrophe at Brackeys",
  },
  {
    date: "Aug 2026",
    title: "A community partnership",
    text: "Orpita at FCAI GD Club Jam 3.",
    href: "https://orpita-studio.web.app/en/news/fcai-gd-club-jam-3/",
    image: "/images/story/a-community-partnership.webp",
    alt: "A community partnership",
  },
];
