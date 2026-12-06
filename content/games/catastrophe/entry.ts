import type { GameEntry, GameText } from "../../types";
import type { Locale } from "@/i18n/config";
import textJson from "./text.json";
import { icon, groups, ceo } from "../helpers";

/** One game page entry: its words come from ./text.json, its numbers from ./facts.ts. */
export const entry: GameEntry = {
    slug: "catastrophe",
    title: "Catastrophe",
    banner: {"src":"/images/games/catastrophe/catastrophe-cover.webp","width":960,"height":480,"alt":""},
    icon: icon("catastrophe"),
    playUrl: "https://orpita-community.itch.io/catastrophe",
    articleSlug: "brackeys-game-jam-2026-2",
    sizeMb: { windows: 72 },
    youtube: { id: "aeMZ6JtuBRQ", title: "Catastrophe, Cursed Casino Card Game | Brackeys Game Jam 2026", thumb: "/images/games/catastrophe/video-thumb.webp" },
    gallery: [{"src": "/images/games/catastrophe/catastrophe-screen2.webp", "width": 1280, "height": 713}, {"src": "/images/games/catastrophe/catastrophe-screen4.webp", "width": 1280, "height": 719}, {"src": "/images/games/catastrophe/catastrophe-screen1.webp", "width": 1280, "height": 719}, {"src": "/images/games/catastrophe/catastrophe-screen3.webp", "width": 1280, "height": 719}],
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
    credits: { ceo, groups: groups([{"role": "Game Design", "people": [{"name": "Norhan Amr", "rank": "Head"}, {"name": "Jana Hamdy"}, {"name": "Maya Ahmad"}, {"name": "Lama Salem"}, {"name": "Rewan Mostafa"}, {"name": "Kero Nabil"}]}, {"role": "Game Art", "people": [{"name": "Esraa Adel", "rank": "Head"}, {"name": "Bassam Tello"}, {"name": "Esraa Anas"}, {"name": "Mayar Mohammed"}, {"name": "Lama Salem"}]}, {"role": "Game Development", "people": [{"name": "Kero Nabil"}, {"name": "Omar Tantawy"}]}, {"role": "Audio", "people": [{"name": "Abanob Nabil", "rank": "Lead"}, {"name": "Jana Hamdy"}, {"name": "Maya Ahmad"}]}]), source: "Credits as published on the itch.io page." },
    news: [{ slug: "brackeys-game-jam-2026-2", date: "Oct 2026", title: "Catastrophe at Brackeys Game Jam 2026.2", text: "Catastrophe finished in the top 11% of more than 2,300 games, with an overall score of 3.571 out of 5.", image: "/images/games/catastrophe/catastrophe-cover.webp", alt: "Catastrophe" }],
    text: textJson as unknown as Record<Locale, GameText>,
};
