import type { GameEntry, GameText } from "../../types";
import type { Locale } from "@/i18n/config";
import textJson from "./text.json";
import { facts } from "./facts";
import { ceo, newsCard } from "../helpers";

/** One game page entry: its words come from ./text.json, its numbers from ./facts.ts. */
export const entry: GameEntry = {
    slug: "the-last-lantern",
    title: "The Last Lantern",
    banner: { src: "/images/games/the-last-lantern/the-last-lantern-cover.webp", width: 960, height: 540, alt: "" },
    icon: "/images/games/the-last-lantern/sm-the-last-lantern-cover.webp",
    playUrl: "https://orpita-community.itch.io/the-last-lantern",
    // The video Amr sent on 5 Dec 2026 (unlisted on the channel). It shows first in the gallery.
    youtube: { id: "uX4JHDtfD9s", title: "The Last Lantern", thumb: "/images/games/the-last-lantern/video-thumb.webp" },
    articleSlug: "gmtk-game-jam-2026",
    jam: facts.jamResult,
    gallery: [
      { src: "/images/games/the-last-lantern/the-last-lantern-screen1.webp", width: 1280, height: 720 },
      { src: "/images/games/the-last-lantern/the-last-lantern-screen2.webp", width: 1280, height: 715 },
      { src: "/images/games/the-last-lantern/the-last-lantern-screen3.webp", width: 1280, height: 723 },
      { src: "/images/games/the-last-lantern/the-last-lantern-screen4.webp", width: 1280, height: 711 },
    ],
    // Names and roles as listed on the game's itch.io page ("Created by Orpita Game Community"), Nov 26, 2026.
    credits: {
      ceo: { name: "Amr Elmahdy", title: "CEO", note: "Community Founder" },
      groups: [
        { role: "Game Design", people: [{ name: "Norhan Amr", rank: "Head" }, { name: "Jana Hamdy" }, { name: "Maya Ahmed" }, { name: "Lama Mohammed" }] },
        { role: "Game Art", people: [{ name: "Esraa Adel", rank: "Head" }, { name: "Menna Alla Mamdouh", rank: "Vice Head" }, { name: "Esraa Anas" }, { name: "Bassam Tello" }, { name: "Mayar Mahamad" }] },
        { role: "Game Development", people: [{ name: "Mohamed Nasser", rank: "Lead" }, { name: "Omar Tantawy" }, { name: "Kerollos Nabil" }, { name: "Amr Abdalla" }] },
        { role: "Audio", people: [{ name: "Abanoob Nabil", rank: "Lead" }, { name: "Jana Hamdy" }, { name: "Maya Ahmed" }] },
      ],
    },
    // Articles tagged with this game on the site (game: 'the-last-lantern' in the article list). Card text from that article.
    news: [newsCard("gmtk-game-jam-2026", { text: "The Last Lantern placed #569 out of 10,000+ entries at GMTK Game Jam 2026, around the top 5.5%, and was played by more than 200 people.", image: "/images/games/the-last-lantern/the-last-lantern-cover.webp", alt: "The Last Lantern" })],
    text: textJson as unknown as Record<Locale, GameText>,
};
