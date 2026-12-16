import type { GameEntry } from "@/content/types";
import type { Platform } from "@/content/types";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { pageUrl } from "@/lib/site";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import BadgeList from "../../shared/BadgeList";
import { ExternalIcon, ItchIcon, PlatformIcon } from "../icons/Icons";

/** Banner with the game's icon, title, genre badges and platforms in front, then Play and Story buttons. */
export default function GameHero({ game, platforms, locale, messages }: { game: GameEntry; platforms: Platform[]; locale: Locale; messages: Messages }) {
  const t = game.text[locale];
  return (
    <>
      <header className="gp-hero">
        <img className="gp-banner" src={game.banner.src} width={game.banner.width} height={game.banner.height} alt="" fetchPriority="high" />
        <div className="gp-id wrap">
          <img className="gp-icon" src={game.icon} width={96} height={96} alt="" />
          <div className="gp-id-text">
            <h1>{game.title}</h1>
            <div className="gp-meta">
              <BadgeList items={t.badges} label={t.jam} />
              <span className="gp-platforms">
                {platforms.map((p) => (
                  <PlatformIcon key={p} platform={p} label={messages.games.platforms[p]} />
                ))}
              </span>
            </div>
          </div>
        </div>
      </header>
      <div className="wrap gp-actions">
        <Button variant="primary" href={game.playUrl} external>
          <ItchIcon />
          {messages.pages.playNow}
          <ExternalIcon />
        </Button>
        {game.articleSlug && (
          <Button variant="secondary" href={pageUrl(locale, `news/${game.articleSlug}/`)}>
            {messages.pages.storyBehind}
            <Arrow />
          </Button>
        )}
      </div>
    </>
  );
}
