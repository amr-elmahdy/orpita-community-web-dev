import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { localeMetadata, staticLocaleParams } from "@/lib/site";
import CollaborationPage from "@/components/page/collaboration/CollaborationPage";
import '@/styles/routes/contact.scss';

export const generateStaticParams = staticLocaleParams;
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, { path: "collaboration/", title: "Partner With Orpita | Universities, Sponsors & Mentors", description: "Partner with Orpita Community in Egypt on university workshops, student game jams, community events, sponsorships, mentoring and talks.", image: { src: '/og-community.webp', width: 1200, height: 630 }, type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CollaborationPage locale={locale} messages={getMessages(locale)} />;
}
