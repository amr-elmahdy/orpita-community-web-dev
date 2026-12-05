import type { GameEntry, GameFacts } from "../types";
import { entry as theLastLantern } from "./the-last-lantern/entry";
import { entry as oneMoreDay } from "./one-more-day/entry";
import { entry as catastrophe } from "./catastrophe/entry";
import { entry as rewind } from "./rewind/entry";
import { entry as finalNotice } from "./final-notice/entry";
import { facts as finalNoticeFacts } from "./final-notice/facts";
import { facts as catastropheFacts } from "./catastrophe/facts";
import { facts as theLastLanternFacts } from "./the-last-lantern/facts";
import { facts as rewindFacts } from "./rewind/facts";
import { facts as oneMoreDayFacts } from "./one-more-day/facts";

/**
 * Every game page, in the order the site lists them. Each game owns one folder:
 * text.json holds its words, facts.ts its numbers, entry.ts joins them.
 */
export const games: GameEntry[] = [theLastLantern, oneMoreDay, catastrophe, rewind, finalNotice];

/** The same games as verified numbers, in the order the games list page draws them. */
export const gameFacts: GameFacts[] = [finalNoticeFacts, catastropheFacts, theLastLanternFacts, rewindFacts, oneMoreDayFacts];
