import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { localeMetadata, staticLocaleParams } from "@/lib/site";
import PrivacyPage from "@/components/page/privacy/PrivacyPage";
import '@/styles/routes/legal.scss';

export const generateStaticParams = staticLocaleParams;
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, { path: "privacy/", title: "Privacy", description: "How Orpita Community handles ratings, comments and browser storage.", image: { src: '/images/orpita.webp', width: 686, height: 669 }, type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PrivacyPage locale={locale} messages={getMessages(locale)} />;
}
