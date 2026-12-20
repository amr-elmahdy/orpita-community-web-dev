/** News article route: one page per article and locale, built statically. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { articles, getArticle } from '@/content';
import ArticlePage from '@/components/page/article/ArticlePage';
import { isLocale, locales } from '@/i18n/config';
import { getMessages } from '@/i18n';
import { pageMetadata } from '@/lib/site';
import { articleJsonLd } from '@/lib/schema';
import '@/styles/routes/article.scss';

export const generateStaticParams = () => locales.flatMap((locale) => articles.map((a) => ({ locale, slug: a.slug })));

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(locale) || !a) return {};
  const t = a.text[locale];
  /* The card words its title without the brand: Discord already prints the site name on its own line. */
  return pageMetadata({ locale, path: `news/${slug}/`, title: t.title, ogTitle: t.title, description: t.description, image: { ...a.hero, alt: t.title }, type: 'article' });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  const a = getArticle(slug);
  if (!isLocale(locale) || !a) notFound();
  const t = a.text[locale];
  const ld = articleJsonLd(
    { title: t.title, description: t.description, published: a.published, slug, image: a.hero.src },
    locale,
  );
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ArticlePage article={a} locale={locale} messages={getMessages(locale)} />
    </>
  );
}
