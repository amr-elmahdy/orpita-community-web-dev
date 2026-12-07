import PageShell from "../../shared/PageShell";
import type { GameEntry } from "@/content/types";
import { getGameFacts } from "@/content/games";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import GameInfo from "./GameInfo";
import GameHero from "./GameHero";
import GameGallery from "./GameGallery";
import QuickStats from "./QuickStats";
import Ratings from "./Ratings";
import Comments from "./Comments";
import RateComment from "./RateComment";
import Credits from "./Credits";
import GameNews from "./GameNews";

/** Game page template. Sections, top to bottom: hero, quick stats, gallery, summary with Game info, ratings. */
export default function GamePage({ game, locale, messages }: { game: GameEntry; locale: Locale; messages: Messages }) {
  const facts = getGameFacts(game.slug);
  if (!facts) throw new Error(`No verified facts for game "${game.slug}" in content/games`);
  const t = game.text[locale];
  const images = game.gallery.map((img, i) => ({ ...img, alt: t.alts[i] ?? "" }));
  return (
    <>
      <PageShell locale={locale} messages={messages} path={`games/${game.slug}/`} mainClassName="cp gp">
        <GameHero game={game} platforms={facts.platforms} locale={locale} messages={messages} />
        <QuickStats game={game} facts={facts} messages={messages} />
        <GameGallery video={game.youtube} images={images} messages={messages} />
        <GameInfo title={game.title} text={t} messages={messages} />
        <Ratings slug={game.slug} facts={facts} jam={game.jam} hasStory={game.hasStory} messages={messages} />
        <Comments slug={game.slug} loadingLabel={messages.pages.commentsLoading} loadError={messages.pages.commentsError} retry={messages.pages.retry} />
        <RateComment slug={game.slug} />
        {game.credits && <Credits credits={game.credits} />}
        {game.news && game.news.length > 0 && <GameNews items={game.news} locale={locale} messages={messages} />}
      </PageShell>
    </>
  );
}
