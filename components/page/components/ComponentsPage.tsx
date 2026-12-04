import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import Link from "next/link";
import Arrow from "../../shared/Arrow";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import ApplySteps from "../join/ApplySteps";
import CommitteeBoard from "../join/CommitteeBoard";
import Countdown from "../join/Countdown";
import Faq from "../join/Faq";
import WorkCycle from "../../home/WorkCycle";
import WorkMascot from "../../home/WorkMascot";
import Ticker from "../../home/Ticker";
import { applySteps } from "@/data/apply-steps";
import { committees } from "@/data/join";
import { roles } from "@/data/roles";
import TeamCard from "../../shared/TeamCard";
import CtaBanner from "../article/CtaBanner";
import FactIcon from "../article/FactIcon";
import MoreArticles from "../article/MoreArticles";
import Star from "../game/Star";
import Avatar from "../game/Avatar";
import QuickStats from "../game/QuickStats";
import GameInfo from "../game/GameInfo";
import GameGallery from "../game/GameGallery";
import Ratings from "../game/Ratings";
import Credits from "../game/Credits";
import GameNews from "../game/GameNews";
import ArticleBlocks from "../article/ArticleBlocks";
import { games, getArticle } from "@/content";
import { getGameFacts } from "@/data/games";
import { teamBoard } from "@/data/team";
import { ChipDemo, ModalDemo, PagerDemo, SelectClosed, SelectOpen, SliderDemo } from "./CgControls";

/** One labelled block in the gallery: the component's name, then the live thing itself. */
function Spec({ name, note, wide, children }: { name: string; note?: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <section className={wide ? "cg-spec cg-spec-wide" : "cg-spec"}>
      <header className="cg-head">
        <code className="cg-name">{name}</code>
        {note && <p className="cg-note">{note}</p>}
      </header>
      <div className="cg-body">{children}</div>
    </section>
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

/** Component gallery: every building block the site uses so far, with its name and states. */
export default function ComponentsPage({ locale, messages }: { locale: Locale; messages: Messages }) {
  const t = messages.how;
  const game = games[0];
  const facts = getGameFacts(game.slug);
  const gt = game.text[locale];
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
            Every building block on the site so far, with the name to use when asking for a
            change. Hidden page: not in the menu, the footer or the sitemap.
          </p>
        </header>

        <div className="wrap">
          <Spec name=".btn" note="The site button. Variants: .btn (primary), .btn.s (secondary), .btn.sm (small), with or without the arrow icon.">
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
          </Spec>

          <Spec name="h1 / h2.section-title / h3 / lead / body" note="The type scale the pages use. Sora for display, the body face for copy.">
            <h1 className="cg-t">Join the Orpita team</h1>
            <h2 className="section-title">How the season works</h2>
            <h3 className="cg-h3">Grow in your track</h3>
            <p className="jn-lead">Lead paragraph: the line under a page title.</p>
            <p className="cg-p">
              Body paragraph: what most copy on the site is set in, at the same size the cards
              and the FAQ answers use.
            </p>
            <p className="cg-mono">Small label · uppercase mono · 11px</p>
          </Spec>

          <Spec name="Colour tokens" note="The palette variables every page reads from.">
            <ul className="cg-swatches">
              {COLOURS.map(([token, label]) => (
                <li key={token}>
                  <span className="cg-swatch" style={{ background: `var(${token})` }} />
                  <code>{label}</code>
                </li>
              ))}
            </ul>
          </Spec>

          <Spec name=".jn-soon badge" note="Status chip under a card, e.g. the jam cards.">
            <div className="cg-row">
              <span className="jn-soon">Portal opens soon</span>
              <span className="jn-soon">Open now</span>
            </div>
          </Spec>

          <Spec name=".jn-alt-card" note="Small card with a title, a line and a status chip.">
            <ul className="jn-alt-grid">
              <li className="jn-alt-card">
                <h3>Take part in the Orpita Game Jam</h3>
                <p>Our own online jam. Anyone can enter.</p>
                <span className="jn-soon">Portal opens soon</span>
              </li>
            </ul>
          </Spec>

          <Spec name="Countdown (components/page/join/Countdown.tsx)" note="Live timer to the season start.">
            <div className="jn-count-card">
              <Countdown />
              <p className="jn-count-date">15 January 2027 · Cairo time</p>
            </div>
          </Spec>

          <Spec name="Committees (components/page/join/CommitteeBoard.tsx)" note="Icon tabs over one panel. States: tab selected, tab idle, panel content, requirement card.">
            <CommitteeBoard />
          </Spec>

          <Spec name="FAQ accordion (components/page/join/Faq.tsx)" note="States: open row and closed row, one open at a time.">
            <Faq />
          </Spec>

          <Spec name="Icons (Lucide, inline)" note="The stroke icons the apply cards and the committees use.">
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
          </Spec>
          <Spec name="Select (components/shared/Select.tsx)" note="Drop-down box. States: closed, open list, highlighted row, chosen row.">
            <div className="cg-row cg-top">
              <SelectClosed />
              <SelectOpen />
            </div>
          </Spec>

          <Spec name="Pager (components/shared/Pager.tsx)" note="Numbered pages with previous and next. States: a page in the middle, and a single page where both steps are disabled.">
            <PagerDemo />
          </Spec>

          <Spec name="SliderControls (components/shared/SliderControls.tsx)" note="Arrows and dots for a slider: .gm-arrow and .gm-dots, with the current dot marked.">
            <SliderDemo />
          </Spec>

          <Spec name="PauseChip (components/shared/PauseChip.tsx)" note="Pause and play chip on a carousel image. States: playing, paused.">
            <ChipDemo />
          </Spec>

          <Spec name="ModalDialog (components/shared/ModalDialog.tsx)" note="The shared dialog with its title and close button. Closed here; press the button to open it over the page, a sheet from the bottom on phones.">
            <ModalDemo />
          </Spec>

          <Spec name="TeamCard (components/shared/TeamCard.tsx)" note="One person on a board. States: with an approved photo, and with a monogram when there is none.">
            <div className="cg-board">
              <TeamCard member={teamBoard[0]} />
              <TeamCard member={{ name: "Nour Adel", role: "Head of Art" }} />
            </div>
          </Spec>

          <Spec name="Star (components/page/game/Star.tsx)" note="A rating star, filled from the bottom in proportion. States: empty, half, full.">
            <div className="cg-row">
              {[0, 2.5, 4, 5].map((v) => (
                <span className="cg-starrow" key={v}>
                  <Star value={v} />
                  <code>{v}</code>
                </span>
              ))}
            </div>
          </Spec>

          <Spec name="Avatar (components/page/game/Avatar.tsx)" note="The built-in comment avatar, one per number, and the round image form for imported comments.">
            <div className="cg-row">
              {[0, 1, 2, 3].map((n) => (
                <Avatar key={n} value={n} />
              ))}
              <Avatar value={1} size={32} />
            </div>
          </Spec>

          <Spec name="FactIcon (components/page/article/FactIcon.tsx)" note="The icon on a facts tile, picked from the tile label by keyword. Shown for each keyword it knows, and the star it falls back to.">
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
          </Spec>

          <Spec name="CtaBanner (components/page/article/CtaBanner.tsx)" note="The banner at the end of an article. States: with a heading and a line, line only, and with the source line under the button.">
            <div className="cg-stack">
              <CtaBanner
                heading="Read the whole story"
                text="The full write-up, with the numbers and the screenshots."
                label="Open the article"
                href="#top"
                sourceWord="Source"
              />
              <CtaBanner label="Open the article" href="#top" sourceWord="Source" />
              <CtaBanner label="Open the article" href="#top" source={{ label: "Orpita news", href: "#top" }} sourceWord="Source" />
            </div>
          </Spec>

          <Spec name="NewsSection (components/shared/NewsSection.tsx)" note="Article cards in the shared news style: image, date, title, line, and a button. The card is not a link, the button is.">
            <MoreArticles current="" locale={locale} messages={messages} />
          </Spec>

          <Spec name="QuickStats (components/page/game/QuickStats.tsx)" note="The stat strip under a game hero, built from the verified facts for that game.">
            <div className="gp cg-gp">
              {facts && <QuickStats game={game} facts={facts} messages={messages} />}
            </div>
          </Spec>

          <Spec name="GameInfo (components/page/game/GameInfo.tsx)" note="The summary block with the game info list beside it.">
            <div className="gp cg-gp">
              <GameInfo title={game.title} text={gt} messages={messages} />
            </div>
          </Spec>

          <Spec name="GameGallery (components/page/game/GameGallery.tsx)" note="The gallery under the hero: the video first when there is one, then the screenshots, with the arrows, the dots and the pause chip.">
            <div className="gp cg-gp">
              <GameGallery video={game.youtube} images={gallery} messages={messages} />
            </div>
          </Spec>

          <Spec name="Ratings (components/page/game/Ratings.tsx)" note="The judging scores, one bar per criterion, with the overall star.">
            <div className="gp cg-gp">
              {facts && <Ratings slug={game.slug} facts={facts} jam={game.jam} hasStory={game.hasStory} messages={messages} />}
            </div>
          </Spec>

          <Spec name="Credits (components/page/game/Credits.tsx)" note="The credits list at the foot of a game page.">
            <div className="gp cg-gp">
              {game.credits ? <Credits credits={game.credits} /> : <p className="cg-p">This game has no credits block.</p>}
            </div>
          </Spec>

          <Spec name="GameNews (components/page/game/GameNews.tsx)" note="The news cards at the foot of a game page.">
            <div className="gp cg-gp">
              {game.news && game.news.length > 0 ? <GameNews items={game.news} locale={locale} messages={messages} /> : <p className="cg-p">This game has no news cards.</p>}
            </div>
          </Spec>

          <Spec name="Article body blocks (components/page/article/ArticleBlocks.tsx)" note="Every block an article can be built from, one of each: text, facts, people, quote, steps, callout, image, photos, cta, figures, team. Taken from the real articles.">
            <div className="ar-body cg-article">
              <ArticleBlocks blocks={oneOfEach} messages={messages} />
            </div>
          </Spec>

          <Spec name="Ticker (components/home/Ticker.tsx)" note="The moving line of words on the home page, .mqt and .mq.">
            <Ticker t={messages.ticker} />
          </Spec>

          <Spec name="Pages, each a container of its own" note="Whole pages. The name is what to ask for; the link opens the real thing.">
            <ul className="cg-inv">
              <li><code>HomePage</code> the home page, app/[locale]/page.tsx, <Link href="/en/">open</Link></li>
              <li><code>AboutPage</code> about, <Link href="/en/about/">open</Link></li>
              <li><code>ContactPage</code> contact form, <Link href="/en/contact/">open</Link></li>
              <li><code>GamesPage</code> games, <Link href="/en/games/">open</Link></li>
              <li><code>GamePage</code> one game, <Link href="/en/games/gmtk-game-jam-2026/">open</Link></li>
              <li><code>NewsPage</code> news, <Link href="/en/news/">open</Link></li>
              <li><code>ArticlePage</code> one article, <Link href="/en/news/fcai-gd-club-jam-3/">open</Link></li>
              <li><code>SeasonsPage</code> seasons, <Link href="/en/seasons/">open</Link></li>
              <li><code>JoinPage</code> join, <Link href="/en/join/">open</Link></li>
              <li><code>PrivacyPage</code> privacy, <Link href="/en/privacy/">open</Link></li>
              <li><code>NotFoundPage</code> 404, .nf, <Link href="/en/no-such-page/">open</Link></li>
              <li><code>UnderConstructionPage</code> under construction, <Link href="/en/under-construction/">open</Link></li>
            </ul>
          </Spec>

          <Spec name="Shared classes that carry a look, not a component" note="Reused across pages, so they are the thing to name in a change.">
            <ul className="cg-inv">
              <li><code>.glass</code> the frosted card surface</li>
              <li><code>.mono</code> the small uppercase label</li>
              <li><code>.grad</code> the gradient text</li>
              <li><code>.quiet-bg</code> the four moving glows behind a page</li>
              <li><code>.journey-news</code> / <code>.nc</code> the news card row and one card</li>
              <li><code>.journey-step</code> / <code>.journey-next</code> the step rows and the next link</li>
              <li><code>.cb-tab</code> the committee tabs</li>
              <li><code>.as-card</code> the apply card</li>
              <li><code>.gt</code> the gallery tile</li>
              <li><code>.slide</code> one slide in a slider</li>
              <li><code>.gp-dialog-body</code> the inside of the modal</li>
              <li><code>.gp-big-star</code> the overall rating star</li>
              <li><code>.gp-cats</code> the category chips on a game</li>
              <li><code>.gp-comment-form</code> the comment form</li>
              <li><code>.gp-wreath-inner</code> the ranking wreath</li>
              <li><code>.nf-planet</code> the 404 planet</li>
              <li><code>.timeline-scroll</code> / <code>.timeline-node</code> the timeline track and a node</li>
              <li><code>.work-tab</code> / <code>.work-panel</code> the season tabs and panel</li>
              <li><code>.hero9</code> / <code>.h9-foot</code> the hero shell and its foot</li>
              <li><code>.orp-foot</code> / <code>.orp-g</code> the footer shell and its grid</li>
              <li><code>.static</code> the layer that stops a moving part</li>
            </ul>
          </Spec>

          <Spec name="Patterns found on the live pages, named" note="Repeated blocks that live inside a page rather than in their own file. Found by opening every page on the preview and by the class sweep.">
            <ul className="cg-inv">
              <li><code>.gm-card</code> a game card on the games page: media, title, line, star and rate, play. Parts: <code>.gm-card-media</code>, <code>.gm-card-body</code>, <code>.gm-card-stats</code>, <code>.gm-card-actions</code>, <code>.gm-card-jam</code></li>
              <li><code>.gm-filter</code> the pill filters over a list: All games, Open now, Opening soon, and the season pills</li>
              <li><code>.ab-stats</code> the number tiles on about: 52+, 5+, 35+</li>
              <li><code>.ct-card</code> a contact card with a line and a button, in <code>.ct-grid</code></li>
              <li><code>.ct-social-row</code> the row of social icons on contact</li>
              <li><code>SeasonTabs</code> the season cards and the chapter under them on seasons</li>
              <li><code>Hero</code> stat row, the three counters under the home hero</li>
              <li><code>Timeline</code> track and nodes on home and seasons</li>
            </ul>
          </Spec>

          <Spec name="Nav bar (identity-src/shared/nav-builder.ts)" note="Built at runtime, not a React component. States: default, scrolled, a menu open, and the phone sheet. On this page: the bar at the top, open Games to see the menu, and narrow the window for the phone sheet.">
            <ul className="cg-inv">
              <li><code>.orb-nav</code> the bar, its links, the Join button</li>
              <li><code>.orb-menu</code> the open menu under a link</li>
              <li><code>.orb-sheet</code> the phone sheet and its rows</li>
            </ul>
          </Spec>

          <Spec name="Footer and Discord block (identity-src/shared/footer-builder.ts)" note="The footer at the bottom of this page is the real one. The Discord block has three states: members listed, nobody online, and the fetch failed.">
            <ul className="cg-inv">
              <li><code>footer.orp-footed</code> columns, social row, back to top</li>
              <li><code>.dc-*</code> the Discord block and its member rows</li>
              <li><code>.dc-fail</code> the block when Discord does not answer</li>
            </ul>
          </Spec>

          <Spec name="Page sections, shown on their own pages" note="Whole sections that only work in place. Open the page named to see one.">
            <ul className="cg-inv">
              <li><code>Hero</code> home, the opening</li>
              <li><code>HeroMotion</code> home, the rotating words</li>
              <li><code>HeroMascots</code> / <code>HeroWave</code> home, the mascots and the wave</li>
              <li><code>Ticker</code> home, the moving line</li>
              <li><code>Story</code> and <code>Timeline</code> home, the story and its milestones</li>
              <li><code>Games</code> / <code>GamesShowcase</code> home, the games strip</li>
              <li><code>RolesGrid</code> home, the tracks</li>
              <li><code>ArchiveArt</code> home, the archive artwork</li>
              <li><code>Join</code> home, the closing block</li>
              <li><code>GamesFeatured</code> / <code>GamesGrid</code> games page</li>
              <li><code>GameHero</code>, <code>GameInfo</code>, <code>QuickStats</code>, <code>GameGallery</code>, <code>Ratings</code>, <code>Star</code>, <code>RateForm</code>, <code>RateComment</code>, <code>Comments</code>, <code>CommentForm</code>, <code>Credits</code>, <code>GameNews</code>, <code>Avatar</code>, <code>Wreath</code>, <code>LiquidStar</code> a game page</li>
              <li><code>NewsFeatured</code> / <code>NewsGrid</code> news page</li>
              <li><code>AboutMedia</code> about page</li>
              <li><code>Blocks</code> article body blocks</li>
              <li><code>Icons</code> the inline icon set</li>
              <li><code>ScrollProgress</code> the reading bar, <code>.prog</code></li>
            </ul>
          </Spec>
        </div>

        <Spec wide name="Apply cards (components/page/join/ApplySteps.tsx)" note="The whole How-to-apply section: five cards, sideways track, arrows on desktop, buttons pinned to the bottom.">
          <ApplySteps />
        </Spec>

        <Spec wide name="Season panel (components/home/WorkCycle.tsx)" note="Phase tabs over the outline panel, with the mascot.">
          <section className="season-cycle" id="how-season">
            <div className="wrap">
              <div className="work-heading how-heading">
                <WorkMascot />
                <h2 className="section-title">How the season works</h2>
                <p>{t.text}</p>
              </div>
              <WorkCycle label={t.cycleLabel} phases={t.phases} />
            </div>
          </section>
        </Spec>
      </main>
      <Footer messages={messages} />
    </>
  );
}
