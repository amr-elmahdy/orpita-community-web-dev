/** Component gallery route (/en/components): a hidden, noindex page listing every building block. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ComponentsPage from "@/components/page/components/ComponentsPage";
import { isLocale } from "@/i18n/config";
import { getMessages } from "@/i18n";

export const dynamicParams = false;

export const generateStaticParams = () => [{ locale: "en" }];

export const metadata: Metadata = {
  title: "Component gallery | Orpita Community",
  description: "Internal gallery of the site's components and their states.",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ locale: string }> };

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale) || locale !== "en") notFound();
  return <ComponentsPage locale={locale} messages={getMessages(locale)} />;
}
