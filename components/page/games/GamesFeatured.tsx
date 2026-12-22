"use client";

import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";
import BadgeList from "../../shared/BadgeList";
import FeaturedSlider from "../../shared/FeaturedSlider";
import Wreath, { WreathSprite } from "../game/Wreath";
import { PlatformIcon } from "../icons/Icons";
import type { OverviewGame } from "@/content/games";
import { formatNumber } from "@/lib/format";
import type { Locale } from "@/i18n/config";

type Labels = { platforms: Record<string, string>; plays: string; rating: string; jam: string; primary: string; secondary: string; dots: string; prev: string; next: string };

/**
 * Featured games: one game at a time in the shared featured slider. This file is the game slide
 * itself: icon, title, badges, platforms, the jam record badge, the numbers and the two buttons.
 */
export default function GamesFeatured({ items, labels, locale = "en" }: { items: OverviewGame[]; labels: Labels; locale?: Locale }) {
  return (
    <>
      <WreathSprite />
      <FeaturedSlider
        items={items}
        imageOf={(game) => game.banner}
        labels={labels}
        locale={locale}
        renderSlide={(game) => (
          <>
            <div className="gm-slide-media">
              <div className="gm-slide-id">
                <img className="gm-slide-icon" src={game.icon} width={72} height={72} alt="" />
                <div>
                  <h3>{game.title}</h3>
                  <div className="gm-slide-meta">
                    <BadgeList items={game.badges} />
                    <span className="gp-platforms">
                      {game.platforms.map((platform) => (
                        <PlatformIcon key={platform} platform={platform} label={labels.platforms[platform] ?? platform} />
                      ))}
                    </span>
                  </div>
                </div>
              </div>
              {game.record && (
                <div className="gm-rank" title={`#${formatNumber(game.record.rank)}`}>
                  <Wreath>
                    <small>{locale === "ar" ? "أعلى" : "Top"}</small>
                    <b dir="ltr">{game.record.top}%</b>
                    <em dir="ltr">#{formatNumber(game.record.rank)}</em>
                  </Wreath>
                  <span>{game.record.label}</span>
                </div>
              )}
            </div>
            <div className="gm-slide-panel">
              <dl className="gm-slide-stats">
                <div>
                  <dt>{labels.plays}</dt>
                  <dd>{formatNumber(game.plays)}</dd>
                </div>
                {game.rating && (
                  <div>
                    <dt>{labels.rating}</dt>
                    <dd>
                      {game.rating.value.toFixed(1)} <small>({formatNumber(game.rating.count)})</small>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>{labels.jam}</dt>
                  <dd>{game.jam}</dd>
                </div>
              </dl>
              <div className="gm-slide-actions">
                <Button variant="primary" href={game.gameHref}>
                  {labels.primary} <Arrow />
                </Button>
                {game.storyHref && (
                  <Button variant="secondary" href={game.storyHref}>
                    {labels.secondary} <Arrow />
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      />
    </>
  );
}
