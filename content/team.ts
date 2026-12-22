import type { Locale } from "@/i18n/config";

/**
 * Team cards on the About page. Portraits are cropped from Amr's own card artwork; the name and
 * role are rendered by the site, not part of the image.
 *
 * Amr confirmed on 28 Nov that the Game Dev lead is credited by name like everyone else, so the
 * card shows "Mohamed Nasser" with the role and his own artwork.
 */
export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  /** Cropped portrait under public/, roughly 4:5. */
  photo: string;
  /** Alt text: name and role, matching the card. */
  alt: string;
  /** LinkedIn profile, opened in a new tab. Empty until Amr sends the URL: the card is then not a link. */
  linkedin?: string;
}

const teamEn: TeamMember[] = [
  {
    slug: 'amr-elmahdy',
    name: 'Amr Elmahdy',
    role: 'Community Founder',
    photo: '/images/team/amr-elmahdy.webp',
    alt: 'Amr Elmahdy, Community Founder',
    linkedin: 'https://www.linkedin.com/in/amrelmahdy001',
  },
  {
    slug: 'norhan-amr',
    name: 'Norhan Amr',
    role: 'Head of Game Design',
    photo: '/images/team/norhan-amr.webp',
    alt: 'Norhan Amr, Head of Game Design',
    linkedin: '',
  },
  {
    slug: 'abanob-nabil',
    name: 'Abanob Nabil',
    role: 'Leader of Audio Production',
    photo: '/images/team/abanob-nabil.webp',
    alt: 'Abanob Nabil, Leader of Audio Production',
    linkedin: '',
  },
  {
    slug: 'esraa-adel',
    name: 'Esraa Adel',
    role: 'Head of Game Art',
    photo: '/images/team/esraa-adel.webp',
    alt: 'Esraa Adel, Head of Game Art',
    linkedin: '',
  },
  {
    slug: 'menna-mamdouh',
    name: 'Menna Mamdouh',
    role: 'Vice Head of Game Art',
    photo: '/images/team/menna-mamdouh.webp',
    alt: 'Menna Mamdouh, Vice Head of Game Art',
    linkedin: '',
  },
  {
    slug: 'game-dev-lead',
    name: 'Mohamed Nasser',
    role: 'Leader of Game Dev',
    photo: '/images/team/game-dev-lead.webp',
    alt: 'Mohamed Nasser, Leader of Game Dev',
    linkedin: '',
  },
];

/** One card on a team board: the current team (About) or a season's board (Seasons). */
export interface BoardMember {
  name: string;
  role: string;
  /** Empty means the card shows a monogram in the portrait frame, never an unapproved photo. */
  photo?: string;
  alt?: string;
  /** LinkedIn profile, opened in a new tab. Empty until Amr sends the URL. */
  linkedin?: string;
}

/**
 * The two heads who joined the board for Season 2. Their portraits are cropped from the
 * 1-year-in-orbit posters Amr sent (30 Nov 2026); the posters themselves are not shown.
 */
const seasonTwoHeadsEn: BoardMember[] = [
  {
    name: 'Mark Asaad',
    role: 'Head of Game Dev',
    photo: '/images/team/mark-asaad.webp',
    alt: 'Mark Asaad, Head of Game Dev',
  },
  {
    name: 'Omar Mahamad',
    role: 'Head of HR',
    photo: '/images/team/omar-mahamad.webp',
    alt: 'Omar Mahamad, Head of HR',
  },
];

/** Role titles in Arabic; names stay in English. Keyed by the English role above. */
export const roleAr: Record<string, string> = {
  "Community Founder": "مؤسس المجتمع",
  "Head of Game Design": "هيد تصميم الألعاب",
  "Leader of Audio Production": "ليدر إنتاج الصوت",
  "Head of Game Art": "هيد فن الألعاب",
  "Vice Head of Game Art": "نائب هيد فن الألعاب",
  "Leader of Game Dev": "ليدر تطوير الألعاب",
  "Head of Game Dev": "هيد تطوير الألعاب",
  "Head of HR": "هيد الموارد البشرية",
  "Founder, Head of Game Design": "مؤسس وهيد تصميم الألعاب",
};

const localizeMember = <T extends { name: string; role: string; alt?: string }>(member: T): T => {
  const role = roleAr[member.role] ?? member.role;
  return { ...member, role, alt: member.alt ? `${member.name}، ${role}` : member.alt };
};

export const team: Record<Locale, TeamMember[]> = {
  en: teamEn,
  ar: teamEn.map(localizeMember),
};

export const seasonTwoHeads: Record<Locale, BoardMember[]> = {
  en: seasonTwoHeadsEn,
  ar: seasonTwoHeadsEn.map(localizeMember),
};

/**
 * The board the About page shows: the current team plus the Season 2 heads, the same eight
 * people as the Season 2 board on Seasons.
 */
export const teamBoardFor = (locale: Locale): BoardMember[] => [
  ...team[locale].map(({ name, role, photo, alt, linkedin }) => ({ name, role, photo, alt, linkedin })),
  ...seasonTwoHeads[locale],
];

/** English board, kept for consumers outside the Join/Seasons group (About). */
export const teamBoard: BoardMember[] = teamBoardFor("en");
