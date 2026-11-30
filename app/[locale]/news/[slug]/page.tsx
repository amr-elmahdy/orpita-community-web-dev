/** News article route: one page per article and locale, built statically. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { articles, getArticle } from '@/content';
import ArticlePage from '@/components/page/ArticlePage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata, SITE } from '@/lib/site';

export const generateStaticParams = () => locales.flatMap((locale) => articles.map((a) => ({ locale, slug: a.slug })));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(locale) || !a) return {};
  const t = a.text[locale];
  return pageMetadata({ locale, path: `news/${slug}/`, title: t.title, description: t.description, image: a.hero.src, type: 'article' });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(locale) || !a) notFound();
  const t = a.text[locale];
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: t.title,
    description: t.description,
    datePublished: a.published,
    image: `${SITE.assetOrigin}${a.hero.src}`,
    inLanguage: locale,
    url: `${SITE.origin}/${locale}/news/${slug}/`,
    publisher: { '@id': `${SITE.origin}/#organization` },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ArticlePage article={a} locale={locale} messages={getMessages(locale)} />
    </>
  );
}
