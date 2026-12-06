import { getGames } from "@/content/games";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { SITE } from "@/lib/site";
import GamesShowcase from "./GamesShowcase";

/** Games section. Every card and the first dossier are in the server HTML. */
export default function Games({ locale, messages }: { locale: Locale; messages: Messages }) {
  return (
    <GamesShowcase
      games={getGames(locale, messages)}
      t={messages.games}
      allGamesHref={`${SITE.origin}/${locale}/games/`}
    />
  );
}
