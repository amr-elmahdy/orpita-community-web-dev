import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { localeMetadata, staticLocaleParams } from "@/lib/site";
import CodeOfConductPage from "@/components/page/legal/CodeOfConductPage";
import '@/styles/routes/legal.scss';

export const generateStaticParams = staticLocaleParams;
type Props = { params: Promise<{ locale: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return localeMetadata(params, { path: "code-of-conduct/", title: "Code of Conduct", description: "How Orpita Community treats each other on the site, the Discord server and at events.", image: { src: '/images/orpita.webp', width: 686, height: 669 }, type: "website" });
}
export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <CodeOfConductPage locale={locale} messages={getMessages(locale)} />;
}
