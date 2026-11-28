/** Members admin route (/en/admin). Amr's uid only; the Firestore rules enforce it server-side. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdminPage from "@/components/page/admin/AdminPage";
import { isLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

export const metadata: Metadata = {
  title: "Profile admin | Orpita Community",
  robots: { index: false, follow: false },
};

type Props = { params: Promise<{ locale: string }> };

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AdminPage locale={locale} m={getMessages(locale)} />;
}
