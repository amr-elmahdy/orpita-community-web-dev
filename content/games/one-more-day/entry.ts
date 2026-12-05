import type { GameEntry, GameText } from "../../types";
import type { Locale } from "@/i18n/config";
import textJson from "./text.json";
import { icon, groups, ceo } from "../helpers";

/** One game page entry: its words come from ./text.json, its numbers from ./facts.ts. */
export const entry: GameEntry = {
    slug: "one-more-day",
    title: "One More Day",
    banner: {"src":"/images/games/one-more-day/one-more-day-cover.webp","width":1350,"height":675,"alt":""},
    icon: icon("one-more-day"),
    playUrl: "https://orpita-community.itch.io/one-more-day",
    articleSlug: "gmtk-game-jam-2025",
    sizeMb: { windows: 35, android: 35 },
    gallery: [{"src": "/images/games/one-more-day/one-more-day-screen1.webp", "width": 1280, "height": 720}, {"src": "/images/games/one-more-day/one-more-day-screen2.webp", "width": 1280, "height": 575}, {"src": "/images/games/one-more-day/one-more-day-screen3.webp", "width": 1280, "height": 586}, {"src": "/images/games/one-more-day/one-more-day-screen4.webp", "width": 1280, "height": 615}],
    // Verified on the game's itch.io page, "Jam Results (GMTK 2025)". The jam submission page was removed, so the link goes to the site 404 page until Amr sets one up (his decision, Nov 26). Overall rank and number of ratings are not shown there, so they are left out.
    jam: {
      name: "GMTK Game Jam 2025",
      url: "/404/",
      entries: 9513,
      categories: [
        { key: "Narrative", rank: 1694, score: 2.933 },
        { key: "Artwork", rank: 2704, score: 3.367 },
        { key: "Audio", rank: 3488, score: 2.867 },
        { key: "Creativity", rank: 6307, score: 2.633 },
        { key: "Enjoyment", rank: 6784, score: 2.2 },
      ],
    },
    credits: { ceo, groups: groups([{"role":"Game design","people":[{"name":"Amr Elmahdy","rank":"Head"},{"name":"Youssef Soliman"},{"name":"Nourhan Amr"},{"name":"Mariam Motaz"},{"name":"Amira Emad"},{"name":"Fatima Nadder"}]},{"role":"Game development","people":[{"name":"Youssef Amr","rank":"Head"},{"name":"Mark Asaad"},{"name":"Mahmoud"},{"name":"Fares Khaled"},{"name":"Sherifa Sayed"}]},{"role":"Game art","people":[{"name":"Esraa Adel","rank":"Head"},{"name":"Chase (Gobstopper)"},{"name":"Kino"}]},{"role":"Music and sound effects","people":[{"name":"Amr Elkhelawy"},{"name":"Josif Ali (Jomoa)"},{"name":"Alex"}]}]) },
    news: [{ slug: "gmtk-game-jam-2025", date: "Aug 2025", title: "Orpita joined GMTK 2025", text: "We're taking on GMTK 2025: a complete game in just 96 hours. Our first major game jam challenge.", image: "/images/games/one-more-day/one-more-day-cover.webp", alt: "One More Day" }],
    text: textJson as unknown as Record<Locale, GameText>,
};
