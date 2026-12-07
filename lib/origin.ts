/**
 * The site's public addresses, and nothing else. This module imports no content, which is what
 * lets content/ read a URL without reaching lib/site.ts: site.ts imports the content registries
 * to decide whether a link points at a real page, so content -> site -> content was a cycle.
 * A URL that changes lives here; the page text stays in i18n/.
 */

/** One public channel the site links to. The URL lives here; the page supplies the mark. */
export type SocialChannel = { name: string; url: string };

/** Public identifiers shared by every language. Page text lives in i18n/. */
export const SITE = {
  origin: 'https://orpita-community.web.app',
  email: 'hello.orpita@gmail.com',
  /** The Discord server: the public invite, and the id the footer widget reads. */
  discord: {
    invite: 'https://discord.gg/9afUNNWVM6',
    serverId: '1546927242896998442',
  },
  /** The press kit is a Drive folder, not a page: absolute, opened in its own tab. */
  pressKit: 'https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M',
  /**
   * Every public channel, in the order the footer shows them: the address, the six profiles,
   * Discord. The footer draws one mark per entry; nothing else lists them.
   */
  socials: [
    { name: 'Email', url: 'mailto:hello.orpita@gmail.com' },
    { name: 'Facebook', url: 'https://www.facebook.com/OrpitaCommunity' },
    { name: 'Instagram', url: 'https://www.instagram.com/orpita_community/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/company/orpita-community/' },
    { name: 'YouTube', url: 'https://www.youtube.com/@orpita-community' },
    { name: 'itch.io', url: 'https://orpita-community.itch.io/' },
    { name: 'GitHub', url: 'https://github.com/Orpita-Community' },
    { name: 'Discord', url: 'https://discord.gg/9afUNNWVM6' },
  ] as SocialChannel[],
  /** Origin that serves /og-community.webp. Set NEXT_PUBLIC_ASSET_ORIGIN for a preview deploy. */
  assetOrigin: process.env.NEXT_PUBLIC_ASSET_ORIGIN || 'https://orpita-community.web.app',
} as const;

/** The URL of one public profile, by the name the site shows. */
export const socialUrl = (name: string): string => SITE.socials.find((s) => s.name === name)?.url ?? '';
