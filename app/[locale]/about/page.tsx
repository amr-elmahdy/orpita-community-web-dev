/** About page route (/en/about, /ar/about). English copy on both routes until the Arabic text exists. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AboutPage, { type CoreMemberCard } from '@/components/page/about/AboutPage';
import { fetchCoreMembers } from '@/lib/profiles/server';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: 'about/',
    title: 'About Orpita Community',
    description:
      'Who Orpita Community is, what we do, how we work, and the people leading our committees in Egypt.',
    image: '/images/games/the-last-lantern/the-last-lantern-banner.webp',
    type: 'website',
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Approved core members (verified orpita mark) lead the team cards; a failed
  // read or an empty list falls back to the static team in data/team.
  const core: CoreMemberCard[] = await fetchCoreMembers()
    .then((rows) =>
      rows.map((p) => ({
        slug: p.slug,
        name: p.displayName,
        role: p.orpita!.role,
        photo: p.avatarUrl,
        linkedin: p.links?.linkedin,
      })),
    )
    .catch(() => []);
  return <AboutPage locale={locale} m={getMessages(locale)} coreMembers={core} />;
}
