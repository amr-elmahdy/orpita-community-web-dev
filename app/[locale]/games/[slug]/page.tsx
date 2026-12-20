/** Game page route: one page per game and locale, built statically. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { games, getGame } from '@/content';
import GamePage from '@/components/page/game/GamePage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';
import { gameJsonLd } from '@/lib/schema';
import '@/styles/routes/game.scss';

export const generateStaticParams = () => locales.flatMap((locale) => games.map((g) => ({ locale, slug: g.slug })));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const game = getGame(slug);
  if (!isLocale(locale) || !game) return {};
  const t = game.text[locale];
  return pageMetadata({ locale, path: `games/${slug}/`, title: game.title, description: t.description, image: { ...game.banner, alt: game.title }, type: 'website' });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const game = getGame(slug);
  if (!isLocale(locale) || !game) notFound();
  const ld = gameJsonLd({ title: game.title, slug, description: game.text[locale].description }, locale);
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <GamePage game={game} locale={locale} messages={getMessages(locale)} />
    </>
  );
}
