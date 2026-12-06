import type { GameEntry, GameText } from "../../types";
import type { Locale } from "@/i18n/config";
import textJson from "./text.json";
import { facts } from "./facts";
import { icon, groups } from "../helpers";

/** One game page entry: its words come from ./text.json, its numbers from ./facts.ts. */
export const entry: GameEntry = {
    slug: "final-notice",
    title: "Final Notice",
    banner: {"src":"/images/games/final-notice/final-notice-cover.webp","width":960,"height":540,"alt":""},
    icon: icon("final-notice"),
    playUrl: "https://orpita-community.itch.io/final-notice",
    articleSlug: null,
    gallery: [{"src":"/images/games/final-notice/final-notice-shot-1.webp","width":960,"height":590},{"src":"/images/games/final-notice/final-notice-shot-2.webp","width":960,"height":590},{"src":"/images/games/final-notice/final-notice-shot-3.webp","width":960,"height":590},{"src":"/images/games/final-notice/final-notice-shot-4.webp","width":960,"height":590},{"src":"/images/games/final-notice/final-notice-shot-5.webp","width":960,"height":590}],
    // Team list as the community gave it. No CEO row, and no ranks, because none were named.
    credits: { groups: groups([{"role":"Development","people":[{"name":"Omar Tantawy"},{"name":"Kero Nabil"}]},{"role":"Art","people":[{"name":"Menna Mamdouh"},{"name":"Mayar Mohamad"},{"name":"Nouranthe1st"},{"name":"Mona Sameh"},{"name":"Alaa Elhaddad"}]},{"role":"Design, story and audio","people":[{"name":"Jana Hamdy"},{"name":"Maya Ahmad"}]}]) },
    // Verified on the game's itch.io page, "Jam Results (Spooktober 2026)": 420 entries, ranked from 4 ratings. Overall rank is not listed (Overall Experience is a category).
    jam: facts.jamResult,
    text: textJson as unknown as Record<Locale, GameText>,
};
