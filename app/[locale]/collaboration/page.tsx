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
  return localeMetadata(params, { path: "collaboration/", title: "Collaboration", description: "Partner with Orpita Community: universities, communities, sponsors and mentors.", image: { src: '/images/orpita.webp', width: 686, height: 669 }, type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CollaborationPage locale={locale} messages={getMessages(locale)} />;
}
