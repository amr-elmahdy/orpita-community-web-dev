import type { GameEntry } from "@/content/types";
import { getGameFacts } from "@/data/games";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Footer from "../shared/Footer";
import GameInfo from "./game/GameInfo";
import GameHero from "./game/GameHero";
import GameGallery from "./game/GameGallery";
import QuickStats from "./game/QuickStats";
import Ratings from "./game/Ratings";
import Comments from "./game/Comments";
import RateComment from "./game/RateComment";
import Credits from "./game/Credits";
import GameNews from "./game/GameNews";
import Nav from "@/components/shared/Nav";

/** Game page template. Sections, top to bottom: hero, quick stats, gallery, summary with Game info, ratings. */
export default function GamePage({ game, locale, messages }: { game: GameEntry; locale: Locale; messages: Messages }) {
  const facts = getGameFacts(game.slug);
  if (!facts) throw new Error(`No verified facts for game "${game.slug}" in data/games.ts`);
  const t = game.text[locale];
  const images = game.gallery.map((img, i) => ({ ...img, alt: t.alts[i] ?? "" }));
  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <Nav messages={messages} joinHref={`/${locale}/join/`} homeHref={`/${locale}/`} />
      <main id="main-content" className="cp gp">
        <GameHero game={game} platforms={facts.platforms} locale={locale} messages={messages} />
        <QuickStats game={game} facts={facts} messages={messages} />
        <GameGallery video={game.youtube} images={images} messages={messages} />
        <GameInfo title={game.title} text={t} messages={messages} />
        <Ratings slug={game.slug} facts={facts} jam={game.jam} hasStory={game.hasStory} messages={messages} />
        <Comments slug={game.slug} loadingLabel={messages.pages.commentsLoading} loadError={messages.pages.commentsError} retry={messages.pages.retry} />
        <RateComment slug={game.slug} />
        {game.credits && <Credits credits={game.credits} />}
        {game.news && game.news.length > 0 && <GameNews items={game.news} locale={locale} messages={messages} />}
      </main>
      <Footer messages={messages} />
    </>
  );
}
