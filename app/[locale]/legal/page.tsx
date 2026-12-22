import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { localeMetadata, staticLocaleParams } from "@/lib/site";
import LegalPage from "@/components/page/legal/LegalPage";
import '@/styles/routes/legal.scss';

export const generateStaticParams = staticLocaleParams;
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, { path: "legal/", title: "Terms, Privacy & Code of Conduct", description: "The Terms of Use, Privacy Policy and Code of Conduct for Orpita Community, in one place.", image: { src: '/og-community.webp', width: 1200, height: 630 }, type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <LegalPage locale={locale} messages={getMessages(locale)} />;
}
