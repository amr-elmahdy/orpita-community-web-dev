/** A game's jam: the name its logo stands for, and the logo itself (taken from the jam's itch.io page).
 * The data lives with each game, in content/games/<slug>/facts.ts, as `jamBadge`; QuickStats reads it. */
export interface JamBadge {
  name: string;
  logo: string;
  width: number;
  height: number;
}
