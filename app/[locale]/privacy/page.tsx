import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { pageMetadata } from "@/lib/site";
import PrivacyPage from "@/components/page/privacy/PrivacyPage";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({ locale, path: "privacy/", title: "Privacy | Orpita Community", description: "How Orpita Community handles ratings, comments and browser storage.", image: "/images/orpita.webp", type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <PrivacyPage locale={locale} m={getMessages(locale)} />;
}
