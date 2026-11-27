/**
 * Team cards on the About page. Portraits are cropped from Amr's own card artwork; the name and
 * role are rendered by the site, not part of the image.
 *
 * The Game Dev lead's identity is not public yet: the name stays as "?????" and the card uses a
 * neutral artwork, so no real name appears in this file, in alt text or in the file names.
 */
export interface TeamMember {
  slug: string;
  name: string;
  role: string;
  /** Cropped portrait under public/, roughly 4:5. */
  photo: string;
  /** Alt text; the Game Dev lead uses the role only, never a name. */
  alt: string;
  /** LinkedIn profile, opened in a new tab. Empty until Amr sends the URL: the card is then not a link. */
  linkedin?: string;
}

export const team: TeamMember[] = [
  {
    slug: 'amr-elmahdy',
    name: 'Amr Elmahdy',
    role: 'Community Founder',
    photo: '/images/team/amr-elmahdy.webp',
    alt: 'Amr Elmahdy, Community Founder',
    linkedin: '',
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
    name: '?????',
    role: 'Leader of Game Dev',
    photo: '/images/team/game-dev-lead.webp',
    alt: 'Portrait of the Game Dev lead',
    linkedin: '',
  },
];
