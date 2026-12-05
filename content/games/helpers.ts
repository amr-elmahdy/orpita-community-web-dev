import type { Credit } from "../types";

/** Helpers shared by the per-game entries, kept out of each file. */
export const icon = (slug: string) => `/images/games/${slug}/sm-${slug}-cover.webp`;
export const ceo = {"name":"Amr Elmahdy","title":"CEO","note":"Community Founder"};
export const groups = (g: { role: string; people: Credit[] }[]) => g;
