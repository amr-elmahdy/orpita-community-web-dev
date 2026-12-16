/** A scratch page for the article design work. It is not in lib/routes.ts, not in the sitemap and
    not linked from anywhere; robots is noindex and nofollow. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getArticle } from "@/content";
import { isLocale, locales } from "@/i18n/config";
import MockArticle from "@/components/mockup/MockArticle";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const metadata: Metadata = {
  title: "Article design mockup",
  robots: { index: false, follow: false },
};

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const article = getArticle("gmtk-game-jam-2025");
  if (!article) notFound();
  return <MockArticle article={article} locale={locale} />;
}
