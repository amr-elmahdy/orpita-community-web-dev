/** Member directory route (/en/members, /ar/members). English copy on both routes until Arabic text exists. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MembersPage from "@/components/page/members/MembersPage";
import { isLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { pageMetadata } from "@/lib/site";
import { fetchActiveProfiles } from "@/lib/profiles/server";

export const generateStaticParams = () => locales.map((locale) => ({ locale }));

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return pageMetadata({
    locale,
    path: "members/",
    title: "Members of Orpita Community",
    description:
      "Meet the game developers, artists, designers and makers of Orpita Community: browse member profiles, portfolios and links.",
    image: "/images/games/the-last-lantern/the-last-lantern-banner.webp",
    type: "website",
  });
}

export default async function Page({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  // Build-time snapshot; the page refetches fresh data in the browser on mount.
  // A failed read never breaks the build: the client refetch fills in.
  const initial = await fetchActiveProfiles().catch(() => []);
  return <MembersPage locale={locale} m={getMessages(locale)} initial={initial} />;
}
