import {
  IMAGE_HOST_RE,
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

/* ---------- Phase 2: report + admin review UI ---------- */
import type { ReportKind } from "./model";

export const REPORT_KINDS: ReportKind[] = ["profile", "image", "impersonation", "other"];
export const REPORT_KIND_LABEL: Record<ReportKind, string> = {
  profile: "Profile content",
  image: "Avatar or image",
  impersonation: "Impersonation",
  other: "Something else",
};

export function validateReport(kind: ReportKind, details: string): string | null {
  if (!REPORT_KINDS.includes(kind)) return "Pick what is wrong with this profile.";
  const n = details.trim().length;
  if (n < LIMITS.reportDetails.min) return "Say what is wrong in a few words.";
  if (n > LIMITS.reportDetails.max) return `Keep it under ${LIMITS.reportDetails.max} characters.`;
  return null;
}

export const validateReviewNote = (note: string): string | null => {
  const n = note.trim().length;
  if (n < LIMITS.reviewNote.min || n > LIMITS.reviewNote.max)
    return `Review note needs ${LIMITS.reviewNote.min}-${LIMITS.reviewNote.max} characters.`;
  return null;
};

/* ---------- Phase 3: works editor UI (contract: profiles/{uid}/works/{workId}) ---------- */

export interface WorkDraft {
  /** Present for works already saved; new works get their id from the title on save. */
  id?: string;
  title: string;
  description: string;
  link: string;
  imageUrl: string;
}

export const emptyWork = (): WorkDraft => ({ title: "", description: "", link: "", imageUrl: "" });

export const WORK_LIMITS = {
  title: { min: 2, max: 80 },
  description: { max: 300 },
} as const;

/** Per-work validation, mirrors validWorkDoc() in the rules. */
export function validateWork(w: WorkDraft): string | null {
  const title = w.title.trim();
  if (title.length < WORK_LIMITS.title.min || title.length > WORK_LIMITS.title.max)
    return `Every work needs a title of ${WORK_LIMITS.title.min}-${WORK_LIMITS.title.max} characters.`;
  if (w.description.trim().length > WORK_LIMITS.description.max)
    return `Work descriptions stay under ${WORK_LIMITS.description.max} characters.`;
  const link = w.link.trim();
  if (!/^https:\/\/\S+$/.test(link) || link.length > LIMITS.urlMax) return "Every work needs an https link.";
  const img = w.imageUrl.trim();
  if (img && (img.length > LIMITS.imageUrlMax || !IMAGE_HOST_RE.test(img)))
    return "Work images must be https links on an allowed host (imgur, postimg, GitHub, itch.io, Google).";
  return null;
}
