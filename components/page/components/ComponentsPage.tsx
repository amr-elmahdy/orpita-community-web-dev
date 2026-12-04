import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import ExtArrow from "../../shared/ExtArrow";
import Footer from "../../shared/Footer";
import NewsSection from "../../shared/NewsSection";
import ScrollProgress from "../../shared/ScrollProgress";
import TeamCard from "../../shared/TeamCard";
import SubNav from "../SubNav";
import Blocks from "../Blocks";
import ApplySteps from "../join/ApplySteps";
import CommitteeBoard from "../join/CommitteeBoard";
import Countdown from "../join/Countdown";
import Faq from "../join/Faq";
import ArticleBlocks from "../article/ArticleBlocks";
import ArticleComments from "../article/ArticleComments";
import CtaBanner from "../article/CtaBanner";
import FactIcon from "../article/FactIcon";
import MoreArticles from "../article/MoreArticles";
import Star from "../game/Star";
import LiquidStar from "../game/LiquidStar";
import Wreath from "../game/Wreath";
import Avatar from "../game/Avatar";
import { AVATAR_NAMES } from "../game/AvatarGlyphs";
import QuickStats from "../game/QuickStats";
import GameInfo from "../game/GameInfo";
import GameGallery from "../game/GameGallery";
import Ratings from "../game/Ratings";
import Credits from "../game/Credits";
import GameNews from "../game/GameNews";
import GameHero from "../game/GameHero";
import ArchiveArt from "../../home/ArchiveArt";
import GameDetails from "../../home/GameDetails";
import Games from "../../home/Games";
import HowWeWork from "../../home/HowWeWork";
import Join from "../../home/Join";
import RolesGrid from "../../home/RolesGrid";
import Story from "../../home/Story";
import Ticker from "../../home/Ticker";
import Timeline from "../../home/Timeline";
import WorkCycle from "../../home/WorkCycle";
import WorkMascot from "../../home/WorkMascot";
import { applySteps } from "@/data/apply-steps";
import { committees } from "@/data/join";
import { roles } from "@/data/roles";
import { teamBoard } from "@/data/team";
import { getGameFacts, getGames } from "@/data/games";
import { getMilestones } from "@/data/story";
import { games, getArticle } from "@/content";
import {
  ChipDemo,
  CommentFormDemo,
  ModalDemo,
  PagerDemo,
  RateFormDemo,
  SelectClosed,
  SelectOpen,
  SliderDemo,
} from "./CgControls";

/** One labelled block in the gallery: what it is called, the file it lives in, then the live thing itself. */
function Cell({
  name,
  file,
  note,
  wide,
  children,
}: {
  name: string;
  file?: string;
  note?: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className={wide ? "cg-cell cg-cell-wide" : "cg-cell"}>
      <header className="cg-head">
        <code className="cg-name">{name}</code>
        {file && <code className="cg-file">{file}</code>}
        {note && <p className="cg-note">{note}</p>}
      </header>
      <div className="cg-body">{children}</div>
    </section>
  );
}

/** One group of look-alike blocks. Everything inside is laid out side by side so the states can be compared. */
function Group({
  id,
  n,
  title,
  note,
  children,
}: {
  id: string;
  n: string;
  title: string;
  note: string;
  children: React.ReactNode;
}) {
  return (
    <section className="cg-group" id={id}>
      <header className="cg-group-head">
        <span className="cg-group-n">{n}</span>
        <h2>{title}</h2>
        <p>{note}</p>
      </header>
      <div className="cg-grid">{children}</div>
    </section>
  );
}

/** Only the names, for the long lists of things that are not a single element. */
function Inventory({ items }: { items: [string, string][] }) {
  return (
    <ul className="cg-inv">
      {items.map(([name, text]) => (
        <li key={name}>
          <code>{name}</code> {text}
        </li>
      ))}
    </ul>
  );
}

const COLOURS = [
  ["--v1", "v1"],
  ["--v2", "v2"],
  ["--v3", "v3"],
  ["--v4", "v4"],
  ["--v5", "v5"],
  ["--bg", "bg"],
  ["--ink", "ink"],
  ["--mute", "mute"],
];

const GROUPS: [string, string, string][] = [
  ["g-foundations", "Foundations", "Type, colour, the surfaces and the labels everything else is built from."],
  ["g-buttons", "Buttons and links", "The button, the two arrows, and the banner that closes an article."],
  ["g-nav", "Navigation and wayfinding", "How a reader moves: the sub bar, paging, slider arrows, the reading bar, the site bar and the footer."],
  ["g-forms", "Selection and forms", "Drop-downs, the comment and rating forms, the countdown and the accordion."],
  ["g-cards", "Cards", "Every card the site repeats, side by side: team, jam, news, article."],
  ["g-rating", "Ratings, stars and comments", "The scoring marks and the comment family, from the star to the whole comment list."],
  ["g-game", "Game page", "The blocks a game page is built from, top to bottom."],
  ["g-home", "Home sections", "The opening, the moving line, the story, the tracks and the closing block."],
  ["g-join", "Join page", "The apply track, the committees, the countdown and the questions."],
  ["g-article", "Article content", "The body blocks, the fact icons and the furniture around a story."],
  ["g-motion", "Motion and helpers", "The pieces that add movement or wiring rather than a look of their own."],
  ["g-pages", "Pages, classes and patterns", "Whole pages, the shared classes that carry a look, and the blocks that only exist inside a page."],
];

/** Component gallery: every building block the site uses, grouped so the look-alikes sit together. */
export default function ComponentsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  const game = games[0];
  const facts = getGameFacts(game.slug);
  const gt = game.text[locale];
  const dataGame = getGames(locale, messages).find((g) => g.slug === game.slug) ?? getGames(locale, messages)[0];
  const gallery = game.gallery.map((img, i) => ({ ...img, alt: gt.alts[i] ?? "" }));
  // One block of each type, taken in article order, so the gallery shows every block
  // without repeating three whole articles.
  const seen = new Set<string>();
  const oneOfEach = ["fcai-gd-club-jam-3", "gmtk-game-jam-2025", "orpita-mini-game-jam-2026", "brackeys-game-jam-2026-2"]
    .flatMap((slug) => getArticle(slug)?.text.en.blocks ?? [])
    .filter((b) => (seen.has(b.type) ? false : (seen.add(b.type), true)));

  return (
    <>
      <SubNav locale={locale} messages={messages} path="components/" noLang />
      <main id="main-content" className="cp cg" lang="en" dir="ltr">
        <header className="cg-hero wrap">
          <h1>Component gallery</h1>
          <p className="jn-lead">
            Every building block the site uses, grouped so that the look-alikes sit side by side and can be
            compared at a glance. The name under each block is what to ask for in a change; the path under it is
            the file it lives in. Hidden page: not in the menu, the footer or the sitemap.
          </p>
          <div className="cg-index" role="navigation" aria-label="Groups on this page">
            <ol>
              {GROUPS.map(([id, title], i) => (
                <li key={id}>
                  <a href={`#${id}`}>
                    <span>{String(i + 1).padStart(2, "0")}</span> {title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </header>

        <div className="wrap">
          <Group
            id="g-foundations"
            n="01"
            title="Foundations"
            note="What everything else is drawn with. Change one of these and the whole site moves, so they are named before the components."
          >
            <Cell
              name="Type scale"
              file="styles/base/_tokens.scss"
              note="h1, h2.section-title, h3, the lead line and body copy. Sora for display, the body face for copy."
            >
              <h1 className="cg-t">Join the Orpita team</h1>
              <h2 className="section-title">How the season works</h2>
              <h3 className="cg-h3">Grow in your track</h3>
              <p className="jn-lead">Lead paragraph: the line under a page title.</p>
              <p className="cg-p">
                Body paragraph: what most copy on the site is set in, at the same size the cards and the FAQ
                answers use.
              </p>
              <p className="cg-mono">Small label · uppercase mono · 11px</p>
            </Cell>

            <Cell name="Colour tokens" file="styles/base/_tokens.scss" note="The palette variables every page reads from.">
              <ul className="cg-swatches">
                {COLOURS.map(([token, label]) => (
                  <li key={token}>
                    <span className="cg-swatch" style={{ background: `var(${token})` }} />
                    <code>{label}</code>
                  </li>
                ))}
              </ul>
            </Cell>

            <Cell
              name=".glass / .mono / .grad"
              file="styles/base/_foundation.scss"
              note="The shared surfaces: the frosted card, the small uppercase label and the gradient text."
            >
              <div className="cg-stack">
                <div className="glass cg-glass">.glass: the frosted card surface</div>
                <span className="mono">.mono: a small uppercase label</span>
                <strong className="grad cg-grad">.grad: gradient text</strong>
              </div>
            </Cell>

            <Cell
              name=".jn-soon badge"
              file="styles/pages/join/_join.scss"
              note="Status chip under a card, e.g. the jam cards. States: closed, open."
            >
              <div className="cg-row">
                <span className="jn-soon">Portal opens soon</span>
                <span className="jn-soon">Open now</span>
              </div>
            </Cell>
          </Group>

          <Group
            id="g-buttons"
            n="02"
            title="Buttons and links"
            note="The two arrows are the same shape: Arrow points right and stays on the site, ExtArrow is the square external-link version. They are shown together so the difference is obvious."
          >
            <Cell
              name=".btn"
              file="styles/identity/04-buttons.scss"
              note="The site button. Variants: .btn (primary), .btn.s (secondary), .btn.sm (small), and the disabled state."
            >
              <div className="cg-row">
                <a className="btn" href="#top">
                  Primary <Arrow />
                </a>
                <a className="btn s" href="#top">
                  Secondary
                </a>
                <a className="btn sm" href="#top">
                  Small <Arrow />
                </a>
                <span className="btn" aria-disabled="true" role="link">
                  Disabled
                </span>
              </div>
            </Cell>

            <Cell name="Arrow" file="components/shared/Arrow.tsx" note="The arrow inside buttons and links that stay on the site.">
              <div className="cg-row cg-arrow-row">
                <span className="btn sm">
                  Play <Arrow />
                </span>
                <a className="cg-link" href="#top">
                  <Arrow /> Back to all games
                </a>
                <span className="cg-icon" aria-hidden="true">
                  <Arrow />
                </span>
              </div>
            </Cell>

            <Cell
              name="ExtArrow (derived from Arrow)"
              file="components/shared/ExtArrow.tsx"
              note="Same size and stroke, square frame: used wherever a link leaves the site. Shown here next to Arrow so the pair can be compared."
            >
              <div className="cg-row cg-arrow-row">
                <a className="cg-link" href="#top">
                  itch.io <ExtArrow />
                </a>
                <span className="cg-icon" aria-hidden="true">
                  <ExtArrow />
                </span>
              </div>
            </Cell>

            <Cell
              wide
              name="CtaBanner"
              file="components/page/article/CtaBanner.tsx"
              note="The banner at the end of an article. States: heading and line, line only, and with the source line under the button."
            >
              <div className="cg-stack cg-banners">
                <CtaBanner
                  heading="Read the whole story"
                  text="The full write-up, with the numbers and the screenshots."
                  label="Open the article"
                  href="#top"
                  sourceWord="Source"
                />
                <CtaBanner text="The full write-up, with the numbers and the screenshots." label="Open the article" href="#top" sourceWord="Source" />
                <CtaBanner
                  label="Open the article"
                  href="#top"
                  source={{ label: "Orpita news", href: "#top" }}
                  sourceWord="Source"
                />
              </div>
            </Cell>
          </Group>

          <Group
            id="g-nav"
            n="03"
            title="Navigation and wayfinding"
            note="The pieces that tell a reader where they are and how to move. Pager, slider arrows and the pause chip are all short controls, so they sit together."
          >
            <Cell
              name="SubNav"
              file="components/page/SubNav.tsx"
              note="The bar at the top of this page. States: default, current page marked, language switch (Arabic routes only)."
            >
              <p className="cg-p">
                Live above this text: the bar under the site header is the component itself, with
                &quot;Components&quot; as its current item. On English routes the language switch stays hidden
                because the Arabic pages are not built yet.
              </p>
            </Cell>

            <Cell
              name="Pager"
              file="components/shared/Pager.tsx"
              note="Numbered pages with previous and next. States: a page in the middle, and a single page where both steps are disabled."
            >
              <PagerDemo />
            </Cell>

            <Cell
              name="SliderControls"
              file="components/shared/SliderControls.tsx"
              note="Arrows and dots for a slider: .gm-arrow and .gm-dots, with the current dot marked."
            >
              <SliderDemo />
            </Cell>

            <Cell
              name="PauseChip"
              file="components/shared/PauseChip.tsx"
              note="Pause and play chip on a carousel image. States: playing, paused. Normally over a screenshot; the stage here is a plain frame."
            >
              <ChipDemo />
            </Cell>

            <Cell
              name="ScrollProgress"
              file="components/shared/ScrollProgress.tsx"
              note="The reading bar (.prog) at the top of a long page. Not drawn on this page: open the home page and scroll."
            >
              <p className="cg-p">
                Mounted once per long page. <a href={`/${locale}/`}>Open the home page</a> and scroll to see it
                fill.
              </p>
            </Cell>

            <Cell
              name="Nav bar (.orb-nav)"
              file="identity-src/shared/nav-builder.ts"
              note="Built at runtime by the identity script, not a React component. States: default, scrolled, a menu open, the phone sheet."
            >
              <Inventory
                items={[
                  [".orb-nav", "the bar, its links, the Join button"],
                  [".orb-menu", "the open menu under a link"],
                  [".orb-sheet", "the phone sheet and its rows"],
                ]}
              />
              <p className="cg-p">
                The bar at the top of this page is the real one. Open Games to see the menu; narrow the window
                for the phone sheet.
              </p>
            </Cell>

            <Cell
              wide
              name="Footer and Discord block"
              file="identity-src/shared/footer-builder.ts"
              note="The footer at the bottom of this page is the real one. The Discord block has three states: members listed, nobody online, and the fetch failed."
            >
              <Inventory
                items={[
                  ["footer.orp-footed", "columns, social row, back to top"],
                  [".dc-*", "the Discord block and its member rows"],
                  [".dc-fail", "the block when Discord does not answer"],
                ]}
              />
            </Cell>
          </Group>

          <Group
            id="g-forms"
            n="04"
            title="Selection and forms"
            note="Everything a visitor fills in or opens. The drop-down is the same component in both states, so closed and open are shown together."
          >
            <Cell
              name="Select, closed"
              file="components/shared/Select.tsx"
              note="Drop-down box. Closed state: the chosen row with its icon."
            >
              <div className="cg-row cg-top">
                <SelectClosed />
              </div>
            </Cell>

            <Cell
              name="Select, open (same component)"
              file="components/shared/Select.tsx"
              note="The list open under the box, with the highlighted row and the chosen row."
            >
              <div className="cg-row cg-top">
                <SelectOpen />
              </div>
            </Cell>

            <Cell
              name="CommentForm"
              file="components/page/game/CommentForm.tsx"
              note="The comment box, open. Name, text and the send button; submitting needs Firebase configured, so on this page it renders its form without sending."
            >
              <CommentFormDemo />
            </Cell>

            <Cell
              name="RateForm"
              file="components/page/game/RateForm.tsx"
              note="One score per criterion, then save. The same form sits behind the rate dialog on a game page."
            >
              <RateFormDemo />
            </Cell>

            <Cell
              name="Countdown"
              file="components/page/join/Countdown.tsx"
              note="Live timer to the season start."
            >
              <div className="jn-count-card">
                <Countdown />
                <p className="jn-count-date">15 January 2027 · Cairo time</p>
              </div>
            </Cell>

            <Cell
              name="Faq accordion"
              file="components/page/join/Faq.tsx"
              note="States: open row and closed row, one open at a time."
            >
              <Faq />
            </Cell>

            <Cell
              name="ModalDialog"
              file="components/shared/ModalDialog.tsx"
              note="The shared dialog with its title and close button. Closed here; press the button to open it over the page, a sheet from the bottom on phones."
            >
              <ModalDemo />
            </Cell>
          </Group>

          <Group
            id="g-cards"
            n="05"
            title="Cards"
            note="Every card the site repeats, in one grid. Team cards are shown in both states: with a photo and with a monogram."
          >
            <Cell
              name="TeamCard"
              file="components/shared/TeamCard.tsx"
              note="One person on a board. States: with an approved photo, and with a monogram when there is none."
            >
              <div className="cg-board">
                <TeamCard member={teamBoard[0]} />
                <TeamCard member={{ name: "Nour Adel", role: "Head of Art" }} />
              </div>
            </Cell>

            <Cell
              name=".jn-alt-card"
              file="styles/pages/join/_join.scss"
              note="Small card with a title, a line and a status chip."
            >
              <ul className="jn-alt-grid">
                <li className="jn-alt-card">
                  <h3>Take part in the Orpita Game Jam</h3>
                  <p>Our own online jam. Anyone can enter.</p>
                  <span className="jn-soon">Portal opens soon</span>
                </li>
              </ul>
            </Cell>

            <Cell
              name=".as-card (apply card)"
              file="components/page/join/ApplySteps.tsx"
              note="One card in the how-to-apply track: icon, step number, title, line. The whole track is in the Join group below."
            >
              <Inventory items={[[".as-card", "one step; .as-ico holds the icon, the arrows sit between cards"]]} />
            </Cell>

            <Cell
              name=".ct-card (contact card)"
              file="styles/pages/contact/_contact.scss"
              note="A contact card with a line and a button, in .ct-grid. Live on the contact page."
            >
              <Inventory items={[[".ct-card", "one contact route"], [".ct-grid", "the pair of them"]]} />
              <p className="cg-p">
                <a href={`/${locale}/contact/`}>Open the contact page</a>.
              </p>
            </Cell>

            <Cell
              name=".gm-card (game card)"
              file="components/page/games/GamesGrid.tsx"
              note="A game on the games page: media, title, line, star and rate, play. Parts: media, body, stats, actions, jam tag."
            >
              <Inventory
                items={[
                  [".gm-card", "the card"],
                  [".gm-card-media", "artwork and the jam ribbon"],
                  [".gm-card-body", "title and line"],
                  [".gm-card-stats", "star, score, plays"],
                  [".gm-card-actions", "rate and play"],
                ]}
              />
              <p className="cg-p">
                <a href={`/${locale}/games/`}>Open the games page</a> to compare the real cards.
              </p>
            </Cell>

            <Cell
              wide
              name="NewsSection"
              file="components/shared/NewsSection.tsx"
              note="Article cards in the shared news style: image, date, title, line, and a button. The card is not a link, the button is. The .nc class is one card in the row."
            >
              <MoreArticles current="" locale={locale} messages={messages} />
            </Cell>
          </Group>

          <Group
            id="g-rating"
            n="06"
            title="Ratings, stars and comments"
            note="The scoring marks come first: Star is the flat one, LiquidStar the liquid-filled variant used for the overall score, Wreath the ring it sits in. Then the whole comment family."
          >
            <Cell
              name="Star"
              file="components/page/game/Star.tsx"
              note="A rating star, filled from the bottom in proportion. States: empty, half, near full, full."
            >
              <div className="cg-row">
                {[0, 2.5, 4, 5].map((v) => (
                  <span className="cg-starrow" key={v}>
                    <Star value={v} />
                    <code>{v}</code>
                  </span>
                ))}
              </div>
            </Cell>

            <Cell
              name="LiquidStar (variant of Star)"
              file="components/page/game/LiquidStar.tsx"
              note="The big overall star: same shape, filled with a moving liquid surface instead of a flat fill."
            >
              <div className="cg-row">
                {[2.5, 4.6].map((v) => (
                  <span className="cg-starrow" key={v}>
                    <LiquidStar value={v} size={72} />
                    <code>{v}</code>
                  </span>
                ))}
              </div>
            </Cell>

            <Cell
              name="Wreath"
              file="components/page/game/Wreath.tsx"
              note="The ring the overall score sits in: laurel on both sides, the score in the middle."
            >
              <Wreath>
                <LiquidStar value={4.6} size={64} />
              </Wreath>
            </Cell>

            <Cell
              name="Ratings"
              file="components/page/game/Ratings.tsx"
              note="The judging scores, one bar per criterion, with the tabs for the jam and general scores and the overall star."
            >
              <div className="gp cg-gp">
                {facts && (
                  <Ratings slug={game.slug} facts={facts} jam={game.jam} hasStory={game.hasStory} messages={messages} />
                )}
              </div>
            </Cell>

            <Cell
              name="Avatar"
              file="components/page/game/Avatar.tsx"
              note="The built-in comment avatar, one per number (eight in all), and the round image form for imported comments."
            >
              <div className="cg-row">
                {[0, 1, 2, 3, 4, 5, 6, 7].map((n) => (
                  <Avatar key={n} value={n} />
                ))}
              </div>
              <div className="cg-row">
                <Avatar value={1} size={32} />
                <Avatar value={"/images/team/amr-elmahdy.webp"} size={48} />
              </div>
            </Cell>

            <Cell
              name="AvatarGlyphs (the artwork behind Avatar)"
              file="components/page/game/AvatarGlyphs.tsx"
              note="Eight illustrated characters as SVG groups, exported as GLYPHS and AVATAR_NAMES. Avatar draws them; nothing else should import this directly."
            >
              <Inventory items={AVATAR_NAMES.map((n) => [n, ""] as [string, string])} />
            </Cell>

            <Cell
              name="Comments"
              file="components/page/game/Comments.tsx"
              note="The comment list with likes, dislikes, replies and the carousel. States: loading, empty, error, one comment, a thread. Renders only when Firebase is configured."
            >
              <p className="cg-p">
                Not drawn here because the gallery build has no Firebase project. On a game page it is the block
                under the ratings.
              </p>
            </Cell>

            <Cell
              name="RateComment"
              file="components/page/game/RateComment.tsx"
              note="The card that opens the rate dialog: a line and a button. Variant of the comment call to action."
            >
              <p className="cg-p">Renders only when Firebase is configured; on a game page it sits under the ratings.</p>
            </Cell>

            <Cell
              name="ArticleComments (variant of Comments)"
              file="components/page/article/ArticleComments.tsx"
              note="The same comment list and form on an article, comment only, no star rating, stored under articles/{slug}."
            >
              <p className="cg-p">
                Returns nothing when Firebase is not configured, which is why the article page shows no comments
                block in that build.
              </p>
            </Cell>
          </Group>

          <Group
            id="g-game"
            n="07"
            title="Game page"
            note="The blocks a game page is built from, in the order they appear. GameHero and GameDetails are the two big ones; QuickStats and GameInfo sit under the hero."
          >
            <Cell
              wide
              name="GameHero"
              file="components/page/game/GameHero.tsx"
              note="The opening: artwork, title, lead, platform icons, the play button and the rating."
            >
              <div className="gp cg-gp">
                <GameHero game={game} platforms={facts?.platforms ?? []} locale={locale} messages={messages} />
              </div>
            </Cell>

            <Cell
              name="QuickStats"
              file="components/page/game/QuickStats.tsx"
              note="The stat strip under a game hero, built from the verified facts for that game."
            >
              <div className="gp cg-gp">{facts && <QuickStats game={game} facts={facts} messages={messages} />}</div>
            </Cell>

            <Cell
              name="GameInfo"
              file="components/page/game/GameInfo.tsx"
              note="The summary block with the game info list beside it, and the dialog that opens the full sheet."
            >
              <div className="gp cg-gp">
                <GameInfo title={game.title} text={gt} messages={messages} />
              </div>
            </Cell>

            <Cell
              wide
              name="GameDetails (dossier)"
              file="components/home/GameDetails.tsx"
              note="The selected-game dossier on the games page: lead, play count, rating, published date, platforms and the jam placings."
            >
              <div className="game-dossier cg-dossier">
                <GameDetails game={dataGame} t={messages.games} />
              </div>
            </Cell>

            <Cell
              wide
              name="GameGallery"
              file="components/page/game/GameGallery.tsx"
              note="The gallery under the hero: the video first when there is one, then the screenshots, with the arrows, the dots and the pause chip."
            >
              <div className="gp cg-gp">
                <GameGallery video={game.youtube} images={gallery} messages={messages} />
              </div>
            </Cell>

            <Cell
              name="Credits"
              file="components/page/game/Credits.tsx"
              note="The credits list at the foot of a game page."
            >
              <div className="gp cg-gp">
                {game.credits ? <Credits credits={game.credits} /> : <p className="cg-p">This game has no credits block.</p>}
              </div>
            </Cell>

            <Cell
              name="GameNews"
              file="components/page/game/GameNews.tsx"
              note="The news cards at the foot of a game page: the same NewsSection, titled News."
            >
              <div className="gp cg-gp">
                {game.news && game.news.length > 0 ? (
                  <GameNews items={game.news} locale={locale} messages={messages} />
                ) : (
                  <p className="cg-p">This game has no news cards.</p>
                )}
              </div>
            </Cell>
          </Group>

          <Group
            id="g-home"
            n="08"
            title="Home sections"
            note="The home page in order. Hero and its moving parts need WebGL and the full viewport, so they are named here and shown in place rather than in a box."
          >
            <Cell
              name="Hero, HeroMotion, HeroMascots, HeroWave"
              file="components/home/Hero.tsx"
              note="The opening. Hero is the shell; HeroMotion is the rotating word; HeroMascots and HeroWave are the WebGL mascots and the wave. Shown in place, not in a box."
            >
              <Inventory
                items={[
                  ["Hero", "headline, intro and the animated word"],
                  ["HeroMotion", "the rotating word, with pause and resume"],
                  ["HeroMascots", "the 3D mascots (client, WebGL)"],
                  ["HeroWave", "the wave under the mascots (client, WebGL)"],
                ]}
              />
              <p className="cg-p">
                <a href={`/${locale}/`}>Open the home page</a>.
              </p>
            </Cell>

            <Cell name="Ticker" file="components/home/Ticker.tsx" note="The moving line of words, .mqt and .mq.">
              <Ticker t={messages.ticker} />
            </Cell>

            <Cell
              wide
              name="HowWeWork"
              file="components/home/HowWeWork.tsx"
              note="The work-cycle intro with the mascot and the phase tabs, then the tracks grid. The cycle can be left out (the about page shows only the tracks)."
            >
              <HowWeWork locale={locale} messages={messages} />
            </Cell>

            <Cell
              name="WorkCycle"
              file="components/home/WorkCycle.tsx"
              note="Phase tabs over the outline panel. Shown on its own here, without the heading."
            >
              <WorkCycle label={t.cycleLabel} phases={t.phases} />
            </Cell>

            <Cell
              name="WorkMascot"
              file="components/home/WorkMascot.tsx"
              note="The 3D mascot that heads the work-cycle section. Shown here in its section heading."
            >
              <div className="work-heading how-heading cg-work-head">
                <WorkMascot />
                <h2 className="section-title">How the season works</h2>
              </div>
            </Cell>

            <Cell
              name="RolesGrid"
              file="components/home/RolesGrid.tsx"
              note="The community tracks, with the new tag on the ones that are open."
            >
              <RolesGrid labels={t.roles} newTag={t.newTag} />
            </Cell>

            <Cell
              wide
              name="Games / GamesShowcase"
              file="components/home/Games.tsx"
              note="The games strip on the home page: one large card, the thumbnails and the link to all games. Games is the thin wrapper that reads the data."
            >
              <Games locale={locale} messages={messages} />
            </Cell>

            <Cell
              wide
              name="Story and Timeline"
              file="components/home/Story.tsx"
              note="The story section and its milestones. Story is the section; Timeline is the track and its nodes, and it is also used on the seasons page."
            >
              <Story locale={locale} messages={messages} />
              <div className="cg-split">
                <Timeline milestones={getMilestones(locale, messages)} t={messages.story} />
              </div>
            </Cell>

            <Cell
              name="ArchiveArt"
              file="components/home/ArchiveArt.tsx"
              note="Decorative archive illustration (SVG). Each use needs its own gradient id."
            >
              <ArchiveArt label="Archive artwork" id="cg-archive" />
            </Cell>

            <Cell
              wide
              name="Join"
              file="components/home/Join.tsx"
              note="The closing block: the two routes, member and business, with their buttons."
            >
              <Join locale={locale} messages={messages} />
            </Cell>
          </Group>

          <Group
            id="g-join"
            n="09"
            title="Join page"
            note="The application path, in the order a visitor meets it: the five steps, the committees, the countdown and the questions."
          >
            <Cell
              wide
              name="ApplySteps"
              file="components/page/join/ApplySteps.tsx"
              note="The whole How-to-apply section: five cards, sideways track, arrows on desktop, buttons pinned to the bottom."
            >
              <ApplySteps />
            </Cell>

            <Cell
              wide
              name="CommitteeBoard"
              file="components/page/join/CommitteeBoard.tsx"
              note="Icon tabs over one panel. States: tab selected, tab idle, panel content, requirement card."
            >
              <CommitteeBoard />
            </Cell>

            <Cell
              name="Icons (Lucide, inline)"
              file="components/page/Icons.tsx"
              note="The stroke icons the apply cards and the committees use, plus the platform marks."
            >
              <ul className="cg-icons">
                {applySteps.map((s) => (
                  <li key={s.key}>
                    <span className="as-ico" aria-hidden="true">
                      {s.icon}
                    </span>
                    <code>{s.title}</code>
                  </li>
                ))}
                {roles.map((r, i) => (
                  <li key={i}>
                    <span className="as-ico" aria-hidden="true">
                      {r.icon}
                    </span>
                    <code>{committees[i]?.label ?? "role"}</code>
                  </li>
                ))}
              </ul>
            </Cell>
          </Group>

          <Group
            id="g-article"
            n="10"
            title="Article content"
            note="The body of a story. Every block type is shown once, in article order, then the small pieces around it."
          >
            <Cell
              wide
              name="ArticleBlocks"
              file="components/page/article/ArticleBlocks.tsx"
              note="Every block an article can be built from, one of each: text, facts, people, quote, steps, callout, image, photos, cta, figures, team. Taken from the real articles."
            >
              <div className="ar-body cg-article">
                <ArticleBlocks blocks={oneOfEach} messages={messages} />
              </div>
            </Cell>

            <Cell
              name="Blocks"
              file="components/page/Blocks.tsx"
              note="The raw block renderer ArticleBlocks wraps: it draws a block and nothing around it. ArticleBlocks adds the section kickers and the numbering."
            >
              <div className="ar-body cg-article">
                <Blocks blocks={oneOfEach.filter((b) => b.type === "text" || b.type === "quote").slice(0, 2)} />
              </div>
            </Cell>

            <Cell
              name="FactIcon"
              file="components/page/article/FactIcon.tsx"
              note="The icon on a facts tile, picked from the tile label by keyword. Shown for each keyword it knows, and the star it falls back to."
            >
              <ul className="cg-icons">
                {["Dates", "Time", "Team", "Overall score", "Theme", "Audio", "Artwork", "Categories", "Narrative", "Innovation", "Gameplay", "Enjoyment", "Competing", "Team spread", "No keyword here"].map((l) => (
                  <li key={l}>
                    <span className="as-ico" aria-hidden="true">
                      <FactIcon label={l} />
                    </span>
                    <code>{l}</code>
                  </li>
                ))}
              </ul>
            </Cell>

            <Cell
              name="ArticleRail"
              file="components/page/article/ArticleRail.tsx"
              note="The desktop rail beside the reading column: the section headings with scroll-spy, and the opening facts. It reads the rendered headings, so it only fills on a real article."
            >
              <p className="cg-p">
                Empty here by design: it is built from the article&apos;s own headings.{" "}
                <a href={`/${locale}/news/fcai-gd-club-jam-3/`}>Open an article</a> to see it.
              </p>
            </Cell>

            <Cell
              name="MoreArticles"
              file="components/page/article/MoreArticles.tsx"
              note="The row of further reading at the end of an article: NewsSection with a title and the current article taken out."
            >
              <MoreArticles current={game.slug} locale={locale} messages={messages} />
            </Cell>
          </Group>

          <Group
            id="g-motion"
            n="11"
            title="Motion and helpers"
            note="No look of their own: these add movement, or wire a component to the page. They are listed with what they touch so a change does not break them."
          >
            <Cell
              name="RevealMotion"
              file="components/shared/RevealMotion.tsx"
              note="Scroll reveal for article and games pages: blocks and tiles rise once with a short stagger. Only transform and opacity; nothing hides without JS."
            >
              <Inventory
                items={[
                  ["variant='article'", "targets .ar-body children, .ar-facts, .ar-people, .ar-steps"],
                  ["variant='games'", "targets the games page cards and tiles"],
                  ["prefers-reduced-motion", "does nothing"],
                ]}
              />
            </Cell>

            <Cell
              name="SeasonsMotion"
              file="components/page/seasons/SeasonsMotion.tsx"
              note="The same reveal for the seasons page: .gm-hero-body children and .sn-picks."
            >
              <Inventory items={[["SeasonsMotion", "no props; mounts once on the seasons page"]]} />
            </Cell>

            <Cell
              name="SeasonTabs"
              file="components/page/seasons/SeasonTabs.tsx"
              note="The season switcher: one card per season and one chapter below, every chapter in the HTML. It needs the page-built SeasonView list, so it is shown in place."
            >
              <p className="cg-p">
                It needs the season records and the team built by the seasons page, so it is shown there.{" "}
                <a href={`/${locale}/seasons/`}>Open the seasons page</a>.
              </p>
            </Cell>

            <Cell
              name=".static / .quiet-bg"
              file="styles/base/_foundation.scss"
              note="The layer that stops a moving part, and the four glows behind a page."
            >
              <Inventory
                items={[
                  [".static", "pins a moving element in place"],
                  [".quiet-bg", "the four soft glows behind a page"],
                ]}
              />
            </Cell>
          </Group>

          <Group
            id="g-pages"
            n="12"
            title="Pages, classes and patterns"
            note="Not components but still the thing to name in a change: whole pages, the classes that carry a look, and the blocks that only exist inside a page."
          >
            <Cell
              wide
              name="Pages, each a container of its own"
              note="Whole pages. The name is what to ask for; the link opens the real thing."
            >
              <Inventory
                items={[
                  ["HomePage", `the home page, app/[locale]/page.tsx, /${locale}/`],
                  ["AboutPage", `about, /${locale}/about/`],
                  ["ContactPage", `contact form, /${locale}/contact/`],
                  ["GamesPage", `games, /${locale}/games/`],
                  ["GamePage", `one game, /${locale}/games/gmtk-game-jam-2026/`],
                  ["NewsPage", `news, /${locale}/news/`],
                  ["ArticlePage", `one article, /${locale}/news/fcai-gd-club-jam-3/`],
                  ["SeasonsPage", `seasons, /${locale}/seasons/`],
                  ["JoinPage", `join, /${locale}/join/`],
                  ["PrivacyPage", `privacy, /${locale}/privacy/`],
                  ["NotFoundPage", `404, .nf, /${locale}/no-such-page/`],
                  ["UnderConstructionPage", `under construction, /${locale}/under-construction/`],
                ]}
              />
            </Cell>

            <Cell
              name="Shared classes that carry a look"
              note="Reused across pages, so they are the thing to name in a change."
            >
              <Inventory
                items={[
                  [".glass", "the frosted card surface"],
                  [".mono", "the small uppercase label"],
                  [".grad", "the gradient text"],
                  [".quiet-bg", "the four moving glows behind a page"],
                  [".journey-news / .nc", "the news card row and one card"],
                  [".journey-step / .journey-next", "the step rows and the next link"],
                  [".cb-tab", "the committee tabs"],
                  [".as-card", "the apply card"],
                  [".gt", "the gallery tile"],
                  [".slide", "one slide in a slider"],
                  [".gp-dialog-body", "the inside of the modal"],
                  [".gp-big-star", "the overall rating star"],
                  [".gp-cats", "the category chips on a game"],
                  [".gp-comment-form", "the comment form"],
                  [".gp-wreath-inner", "the ranking wreath"],
                  [".nf-planet", "the 404 planet"],
                  [".timeline-scroll / .timeline-node", "the timeline track and a node"],
                  [".work-tab / .work-panel", "the season tabs and panel"],
                  [".hero9 / .h9-foot", "the hero shell and its foot"],
                  [".orp-foot / .orp-g", "the footer shell and its grid"],
                ]}
              />
            </Cell>

            <Cell
              name="Patterns found on the live pages, named"
              note="Repeated blocks that live inside a page rather than in their own file."
            >
              <Inventory
                items={[
                  [".gm-card", "a game card: media, title, line, star and rate, play"],
                  [".gm-filter", "the pill filters over a list: All games, Open now, Opening soon"],
                  [".ab-stats", "the number tiles on about: 52+, 5+, 35+"],
                  [".ct-card", "a contact card with a line and a button, in .ct-grid"],
                  [".ct-social-row", "the row of social icons on contact"],
                  ["SeasonTabs", "the season cards and the chapter under them on seasons"],
                  ["Hero stat row", "the three counters under the home hero"],
                  ["Timeline", "track and nodes on home and seasons"],
                ]}
              />
            </Cell>
          </Group>
        </div>
      </main>
      <Footer messages={messages} />
    </>
  );
}
