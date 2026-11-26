// Game pages built from the old site's verified game data and each game's itch.io page. English only for now (the Arabic text is a copy of the English until it is translated).
import type { GameEntry, Credit } from "./types";
import omd from "./games/one-more-day.json";
import cat from "./games/catastrophe.json";
import rew from "./games/rewind.json";
import fin from "./games/final-notice.json";

type Pair = GameEntry["text"];
const icon = (s: string) => `/images/games/${s}/sm-${s}-cover.webp`;
const ceo = {"name":"Amr Elmahdy","title":"CEO","note":"Community Founder"};
const groups = (g: { role: string; people: Credit[] }[]) => g;

export const moreGames: GameEntry[] = [
  {
    slug: "one-more-day",
    title: "One More Day",
    banner: {"src":"/images/games/one-more-day/one-more-day-cover.webp","width":1350,"height":675,"alt":""},
    icon: icon("one-more-day"),
    playUrl: "https://orpita-community.itch.io/one-more-day",
    articleSlug: "orpita-joined-gmtk2025",
    sizeMb: { windows: 35, android: 35 },
    gallery: [{"src":"/images/games/one-more-day/one-more-day-screen1.webp","width":1280,"height":720},{"src":"/images/games/one-more-day/one-more-day-screen2.webp","width":1280,"height":720},{"src":"/images/games/one-more-day/one-more-day-screen3.webp","width":1280,"height":720},{"src":"/images/games/one-more-day/one-more-day-screen4.webp","width":1280,"height":720},{"src":"/images/games/one-more-day/one-more-day-screen5.webp","width":1280,"height":720},{"src":"/images/games/one-more-day/one-more-day-screen6.webp","width":1280,"height":720}],
    // Jam results: the GMTK 2025 submission page now redirects to the game page, so no jam ranks can be verified. Left out on purpose.
    credits: { ceo, groups: groups([{"role":"Game design","people":[{"name":"Amr Elmahdy","rank":"Head"},{"name":"Youssef Soliman"},{"name":"Nourhan Amr"},{"name":"Mariam Motaz"},{"name":"Amira Emad"},{"name":"Fatima Nadder"}]},{"role":"Game development","people":[{"name":"Youssef Amr","rank":"Head"},{"name":"Mark Asaad"},{"name":"Mahmoud"},{"name":"Fares Khaled"},{"name":"Sherifa Sayed"}]},{"role":"Game art","people":[{"name":"Esraa Adel","rank":"Head"},{"name":"Chase (Gobstopper)"},{"name":"Kino"}]},{"role":"Music and sound effects","people":[{"name":"Amr Elkhelawy"},{"name":"Josif Ali (Jomoa)"},{"name":"Alex"}]}]) },
    news: [{ slug: "orpita-joined-gmtk2025", date: "Aug 2025", title: "Orpita joined GMTK 2025", text: "We're taking on GMTK 2025: a complete game in just 96 hours. Our first major game jam challenge.", image: "/images/games/one-more-day.webp", alt: "One More Day" }],
    text: omd as unknown as Pair,
  },
  {
    slug: "catastrophe",
    title: "Catastrophe",
    banner: {"src":"/images/games/catastrophe/catastrophe-cover.webp","width":960,"height":540,"alt":""},
    icon: icon("catastrophe"),
    playUrl: "https://orpita-community.itch.io/catastrophe",
    articleSlug: "brackeys-game-jam-2026-2",
    sizeMb: { windows: 72 },
    youtube: { id: "aeMZ6JtuBRQ", title: "Catastrophe, Cursed Casino Card Game | Brackeys Game Jam 2026", thumb: "/images/games/catastrophe/video-thumb.webp" },
    gallery: [{"src":"/images/games/catastrophe/catastrophe-screen2.webp","width":1280,"height":714},{"src":"/images/games/catastrophe/catastrophe-screen1.webp","width":1280,"height":720},{"src":"/images/games/catastrophe/catastrophe-screen3.webp","width":1280,"height":720},{"src":"/images/games/catastrophe/catastrophe-screen4.webp","width":1280,"height":720}],
    // Verified on the jam page https://itch.io/jam/brackeys-16/rate/4950365 (Nov 26, 2026): 2,237 entries, ranked from 52 ratings, raw scores.
    jam: {
      name: "Brackeys Game Jam 2026.2",
      url: "https://itch.io/jam/brackeys-16/rate/4950365",
      entries: 2237,
      overall: { rank: 254 },
      ratings: 52,
      categories: [
        { key: "Visuals", rank: 46, score: 4.481 },
        { key: "Audio", rank: 145, score: 3.654 },
        { key: "Innovation", rank: 378, score: 3.308 },
        { key: "Gameplay", rank: 437, score: 3.25 },
        { key: "Enjoyment", rank: 497, score: 3.346 },
        { key: "Theme", rank: 649, score: 3.385 },
      ],
    },
    credits: { ceo, groups: groups([{"role":"Game design","people":[{"name":"Nourhan Amr Mohamed Talaat","rank":"Head"},{"name":"Jana Hamdy"},{"name":"Maya Ahmed Lotfy"},{"name":"Lama Salem"},{"name":"روان مصطفى"}]},{"role":"Game development","people":[{"name":"Kerollos Makar"},{"name":"عمر مسعود"}]},{"role":"Game art","people":[{"name":"Esraa Adel","rank":"Head"},{"name":"Esraa Anas"},{"name":"Mayar Mohammed"},{"name":"Bassam Tello"}]},{"role":"Audio and community","people":[{"name":"Abanob Nabil","rank":"Lead"}]}]), source: "Credits as published in the results post on LinkedIn." },
    news: [{ slug: "brackeys-game-jam-2026-2", date: "Oct 2026", title: "Catastrophe at Brackeys Game Jam 2026.2", text: "Catastrophe finished in the top 11% of more than 2,300 games, with an overall score of 3.571 out of 5.", image: "/images/games/catastrophe.webp", alt: "Catastrophe" }],
    text: cat as unknown as Pair,
  },
  {
    slug: "rewind",
    title: "Rewind",
    banner: {"src":"/images/games/rewind/rewind-cover.webp","width":960,"height":540,"alt":""},
    icon: icon("rewind"),
    playUrl: "https://orpita-community.itch.io/rewind",
    articleSlug: "orpita-mini-game-jam-2026",
    gallery: [{"src":"/images/games/rewind/rewind-screen1.webp","width":1280,"height":720}],
    credits: { ceo, groups: groups([{"role":"Game design","people":[{"name":"Norhan Amr","rank":"Head"},{"name":"Jana Hamdy"},{"name":"Lama"},{"name":"Maya Ahmad"},{"name":"Fares"},{"name":"Rawan"}]},{"role":"Game development","people":[{"name":"Mohamed","rank":"Head"},{"name":"Kirollos Nabil"},{"name":"Omar Tantawi"}]},{"role":"Game art","people":[{"name":"Esraa Adel","rank":"Head"},{"name":"Menna Mamdouh"},{"name":"Bassam"},{"name":"Esraa Anas"}]},{"role":"Game audio","people":[{"name":"Abanoub","rank":"Head"},{"name":"Jana Hamdy"},{"name":"Maya"}]}]), source: "Credits as published on the itch.io page." },
    news: [{ slug: "orpita-mini-game-jam-2026", date: "Jul 2026", title: "Orpita Mini Game Jam 2026", text: "An internal practice jam we ran in July 2026 to rehearse a full game jam before GMTK 2026. It produced Rewind.", image: "/images/games/rewind.webp", alt: "Rewind" }],
    text: rew as unknown as Pair,
  },
  {
    slug: "final-notice",
    title: "Final Notice",
    banner: {"src":"/images/games/final-notice/final-notice-cover.webp","width":960,"height":540,"alt":""},
    icon: icon("final-notice"),
    playUrl: "https://orpita-community.itch.io/final-notice",
    articleSlug: null,
    gallery: [{"src":"/images/games/final-notice/final-notice-cover.webp","width":960,"height":540}],
    text: fin as unknown as Pair,
  },
];
