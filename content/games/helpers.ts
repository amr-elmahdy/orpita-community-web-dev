import type { Credit, JamResult } from "../types";

/** Helpers shared by the per-game entries, kept out of each file. */
export const icon = (slug: string) => `/images/games/${slug}/sm-${slug}-cover.webp`;
export const ceo = {"name":"Amr Elmahdy","title":"CEO","note":"Community Founder"};
export const groups = (g: { role: string; people: Credit[] }[]) => g;

/** The three best jam categories, as the home dossier lists them: [category, rank, total entries]. */
export const topResults = (jam: JamResult) =>
  jam.categories
    .slice()
    .sort((a, b) => a.rank - b.rank)
    .slice(0, 3)
    .map((c) => [c.key, c.rank, jam.entries] as [string, number, number]);
