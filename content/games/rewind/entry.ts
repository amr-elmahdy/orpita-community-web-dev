import type { GameEntry, GameText } from "../../types";
import type { Locale } from "@/i18n/config";
import textJson from "./text.json";
import { icon, groups, ceo } from "../helpers";

/** One game page entry: its words come from ./text.json, its numbers from ./facts.ts. */
export const entry: GameEntry = {
    slug: "rewind",
    title: "Rewind",
    banner: {"src":"/images/games/rewind/rewind-cover.webp","width":960,"height":540,"alt":""},
    icon: icon("rewind"),
    playUrl: "https://orpita-community.itch.io/rewind",
    articleSlug: "orpita-mini-game-jam-2026",
    gallery: [{"src":"/images/games/rewind/rewind-screen1.webp","width":1280,"height":720}],
    credits: { ceo, groups: groups([{"role":"Game design","people":[{"name":"Norhan Amr","rank":"Head"},{"name":"Jana Hamdy"},{"name":"Lama"},{"name":"Maya Ahmad"},{"name":"Fares"},{"name":"Rawan"}]},{"role":"Game development","people":[{"name":"Mohamed","rank":"Head"},{"name":"Kirollos Nabil"},{"name":"Omar Tantawi"}]},{"role":"Game art","people":[{"name":"Esraa Adel","rank":"Head"},{"name":"Menna Mamdouh"},{"name":"Bassam"},{"name":"Esraa Anas"}]},{"role":"Game audio","people":[{"name":"Abanoub","rank":"Head"},{"name":"Jana Hamdy"},{"name":"Maya"}]}]), source: "Credits as published on the itch.io page." },
    news: [{ slug: "orpita-mini-game-jam-2026", date: "Jul 2026", title: "Orpita Mini Game Jam 2026", text: "An internal practice jam we ran in July 2026 to rehearse a full game jam before GMTK 2026. It produced Rewind.", image: "/images/games/rewind/rewind-cover.webp", alt: "Rewind" }],
    text: textJson as unknown as Record<Locale, GameText>,
};
