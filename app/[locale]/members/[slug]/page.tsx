/** Member profile route (/en/members/[slug], /ar/members/[slug]). English copy until Arabic text exists. */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import MemberProfilePage from "@/components/page/members/MemberProfilePage";
import { isLocale, locales } from "@/i18n/config";
import { getMessages } from "@/i18n";
import { pageMetadata, SITE } from "@/lib/site";
import { fetchActiveProfiles, fetchActiveProfileBySlug, personJsonLd } from "@/lib/profiles/server";

// Static export: one page per profile known at build time. Profiles created
// after the build get their page on the next rebuild.
export const dynamicParams = false;

export async function generateStaticParams() {
  const profiles = await fetchActiveProfiles().catch(() => []);
  return locales.flatMap((locale) => profiles.map((p) => ({ locale, slug: p.slug })));
}

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const profile = await fetchActiveProfileBySlug(slug).catch(() => undefined);
  if (!profile) return {};
  return pageMetadata({
    locale,
    path: `members/${slug}/`,
    title: `${profile.displayName} - Orpita Community member`,
    description: profile.headline ?? `${profile.displayName}'s member profile on Orpita Community.`,
    image: "/images/games/the-last-lantern/the-last-lantern-banner.webp",
    type: "website",
  });
}

export default async function Page({ params }: Props) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await fetchActiveProfileBySlug(slug).catch(() => undefined);
  if (!profile) notFound();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd(profile, `${SITE.origin}/${locale}`)) }}
      />
      <MemberProfilePage locale={locale} m={getMessages(locale)} initial={profile} />
    </>
  );
}
