import type { GameEntry } from "../types";
import { entry as theLastLantern } from "./the-last-lantern/entry";
import { entry as oneMoreDay } from "./one-more-day/entry";
import { entry as catastrophe } from "./catastrophe/entry";
import { entry as rewind } from "./rewind/entry";
import { entry as finalNotice } from "./final-notice/entry";

/**
 * Every game page, in the order the site lists them. Each game owns one folder:
 * text.json holds its words, facts.ts its numbers, entry.ts joins them.
 *
 * The list lives here, apart from games/index.ts, because lib/site.ts needs the slugs to
 * decide whether a link points at a real page. index.ts imports lib/site for pageUrl, so a
 * list inside it would put lib/site.ts back inside an import cycle; this module imports
 * nothing from lib/.
 */
export const games: GameEntry[] = [theLastLantern, oneMoreDay, catastrophe, rewind, finalNotice];
