import type { GameEntry } from "@/content/types";
import type { GameFacts } from "@/content/types";
import type { Messages } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { fill } from "@/i18n";
import { sizeLabel } from "@/lib/game-stats";
import { jamBadgeOf } from "@/content/games";
import Star from "./Star";
import { formatNumber } from "@/lib/format";



/** Size, players and rating in one row with dividers. Each cell is left out when the game has no data for it. */
export default function QuickStats({ game, facts, messages, locale = "en" }: { game: GameEntry; facts: GameFacts; messages: Messages; locale?: Locale }) {
  const size = sizeLabel(game.sizeMb);
  const rating = facts.rating;
  const jam = jamBadgeOf(game.slug);
  return (
    <ul className="gp-stats wrap">
      {size && (
        <li>
          <span>{messages.pages.statSize}</span>
          <b dir="ltr">{size}</b>
        </li>
      )}
      <li>
        <span>{messages.pages.statPlayers}</span>
        <b dir="ltr">{formatNumber(facts.playCount)}</b>
      </li>
      {rating && (
        <li>
          <span>{messages.pages.statRating}</span>
          <b dir="ltr" title={fill(messages.pages.ratingOf, { value: rating.value.toFixed(1) })}>
            <Star value={rating.value} />
            {rating.value.toFixed(1)}
          </b>
        </li>
      )}
      {jam && (
        <li className="gp-stat-jam">
          <span>{locale === "ar" ? "الجام" : "Jam"}</span>
          <img src={jam.logo} width={jam.width} height={jam.height} alt={jam.name} title={jam.name} decoding="async" />
        </li>
      )}
    </ul>
  );
}
