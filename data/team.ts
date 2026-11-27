/**
 * Team cards on the About page. Names and roles are taken from the credits already published
 * on the game pages (content/) so the site never says two different things about one person.
 * Photos arrive later: drop the file in public/images/team/ and set `photo` to its path.
 */
export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  /** Badge shown beside the role, e.g. Head, Lead, Vice Head. */
  rank?: string;
  /** Path under public/, e.g. /images/team/amr-elmahdy.webp. Empty until Amr sends the photo. */
  photo?: string;
}

export const team: TeamMember[] = [
  { slug: 'amr-elmahdy', name: 'Amr Elmahdy', role: 'Founder & CEO' },
  { slug: 'norhan-amr', name: 'Norhan Amr', role: 'Game Design', rank: 'Head' },
  { slug: 'mohamed-nasser', name: 'Mohamed Nasser', role: 'Game Development', rank: 'Lead' },
  { slug: 'esraa-adel', name: 'Esraa Adel', role: 'Game Art', rank: 'Head' },
  { slug: 'menna-mamdouh', name: 'Menna Mamdouh', role: 'Game Art', rank: 'Vice Head' },
  { slug: 'abanob-nabil', name: 'Abanob Nabil', role: 'Audio', rank: 'Lead' },
];

/** Two initials for the photo placeholder, e.g. "AE". */
export const initialsOf = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
