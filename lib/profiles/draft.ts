import {
  LIMITS,
  type Committee,
  type LinkKey,
  type ProfileDoc,
  type ProfileLinks,
  type Specialization,
} from "./model";

/** UI-side shapes and labels. Stored values stay the backend's kebab-case ids
 *  (lib/profiles/model.ts); these maps are the only place English labels attach. */

export const SPEC_LABEL: Record<Specialization, string> = {
  "game-dev": "Game Development",
  "game-art": "Game Art",
  "game-design": "Game Design",
  audio: "Audio",
  hr: "HR",
  "media-marketing": "Media & Marketing",
  pr: "PR",
  pm: "Project Management",
  other: "Other",
};

export const COMMITTEE_LABEL: Record<Committee, string> = {
  "game-dev": "Game Dev",
  "game-art": "Game Art",
  "game-design": "Game Design",
  audio: "Audio",
  hr: "HR",
  "media-marketing": "Media & Marketing",
  pr: "PR",
  pm: "PM",
};

export const LINK_LABEL: Record<LinkKey, string> = {
  github: "GitHub",
  linkedin: "LinkedIn",
  itch: "itch.io",
  portfolio: "Portfolio",
  youtube: "YouTube",
  x: "X",
};

export const LINK_HINT: Record<LinkKey, string> = {
  github: "https://github.com/you",
  linkedin: "https://linkedin.com/in/you",
  itch: "https://you.itch.io",
  portfolio: "https://your-site.com",
  youtube: "https://youtube.com/@you",
  x: "https://x.com/you",
};

export const CLAIM_SEASON_OPTIONS = [1, 2, 3] as const;

/** The editable profile fields (everything an owner update may touch). */
export interface ProfileDraft {
  displayName: string;
  slug: string;
  specializations: Specialization[];
  headline: string;
  bio: string;
  avatarUrl: string;
  links: ProfileLinks;
}

export interface ClaimDraft {
  role: string;
  committee: Committee | "";
  seasons: number[];
  note: string;
}

export const emptyDraft = (): ProfileDraft => ({
  displayName: "",
  slug: "",
  specializations: [],
  headline: "",
  bio: "",
  avatarUrl: "",
  links: {},
});

/** A stored profile into the edit form's draft shape. Timestamps are not needed. */
export const draftFromProfile = (p: Omit<ProfileDoc, "createdAt" | "updatedAt">): ProfileDraft => ({
  displayName: p.displayName,
  slug: p.slug,
  specializations: p.specializations,
  headline: p.headline ?? "",
  bio: p.bio ?? "",
  avatarUrl: p.avatarUrl ?? "",
  links: { ...(p.links ?? {}) },
});

export const LIMITS_UI = {
  displayNameMax: LIMITS.displayName.max,
  headlineMax: LIMITS.headline.max,
  bioMax: LIMITS.bio.max,
  urlMax: LIMITS.urlMax,
  maxSpecializations: LIMITS.maxSpecializations,
  claimRoleMax: LIMITS.claimRole.max,
  claimNoteMax: LIMITS.claimNote.max,
} as const;
