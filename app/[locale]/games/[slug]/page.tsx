/** Game page route: one page per game and locale, built statically. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { games, getGame } from '@/content';
import { getGameFacts } from '@/content/games';
import GamePage from '@/components/page/game/GamePage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';
import { breadcrumbJsonLd, gameJsonLd } from '@/lib/schema';
import '@/styles/routes/game.scss';

export const generateStaticParams = () => locales.flatMap((locale) => games.map((g) => ({ locale, slug: g.slug })));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const game = getGame(slug);
  if (!isLocale(locale) || !game) return {};
  const t = game.text[locale];
  const seoTitle: Record<string, Record<string, string>> = {
    catastrophe: { en: 'Catastrophe — Cursed Casino Card Game', ar: 'Catastrophe — لعبة كروت كازينو ملعونة' },
    'final-notice': { en: 'Final Notice — Spooky Visual Novel', ar: 'Final Notice — فيجوال نوفل مرعبة' },
    'one-more-day': { en: 'One More Day — Narrative Hospital Game', ar: 'One More Day — لعبة حكي في مستشفى' },
    rewind: { en: 'Rewind — Retro Platformer', ar: 'Rewind — بلاتفورمر ريترو' },
    'the-last-lantern': { en: 'The Last Lantern — 2D Horror Exploration Game', ar: 'The Last Lantern — لعبة رعب واستكشاف 2D' },
  };
  return pageMetadata({ locale, path: `games/${slug}/`, title: seoTitle[slug]?.[locale] ?? game.title, description: t.description, image: { ...game.banner, alt: game.title }, type: 'website' });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const game = getGame(slug);
  if (!isLocale(locale) || !game) notFound();
  const t = game.text[locale];
  const ld = gameJsonLd(
    {
      title: game.title,
      slug,
      description: t.description,
      image: game.banner.src,
      genre: t.badges,
      platforms: getGameFacts(slug)?.platforms ?? [],
      published: game.text.en.info.published,
      playUrl: game.playUrl,
    },
    locale,
  );
  const crumbs = breadcrumbJsonLd(locale, { name: locale === 'ar' ? 'الألعاب' : 'Games', path: 'games/' }, game.title, `games/${slug}/`);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(crumbs) }} />
      <GamePage game={game} locale={locale} messages={getMessages(locale)} />
    </>
  );
}
