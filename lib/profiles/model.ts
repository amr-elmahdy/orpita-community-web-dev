/**
 * Member profiles (Phase 1): shared data model.
 *
 * Firestore layout (dev project; enforced by firestore.profiles.rules):
 *   profiles/{uid}                     one public profile per signed-in user (document id = auth uid)
 *   profiles/{uid}/private/{doc}       owner-only data (contact email); never publicly readable
 *   slugs/{slug}                       unique slug reservation, written in the same batch as profile creation
 *   claims/{uid}                       Orpita affiliation claim; private until an admin approves it
 *   reports/{reporterUid}_{targetUid}  abuse reports; readable only by admins
 *   profiles/{uid}/works/{workId}      one work entry per doc; public only while the profile is active
 *   rateLimits/{uid}                   per-user write counter (Phase 3 rate limits)
 *
 * Keep every constant and validator here in sync with firestore.profiles.rules;
 * tests/firestore-profiles-rules.mjs is the source of truth for what passes.
 */
import type { Timestamp } from "firebase/firestore";

export const SPECIALIZATIONS = [
  "game-dev",
  "game-art",
  "game-design",
  "audio",
  "hr",
  "media-marketing",
  "pr",
  "pm",
  "other",
] as const;
export type Specialization = (typeof SPECIALIZATIONS)[number];

/** Orpita committees (used for verified affiliation marks and claims). */
export const COMMITTEES = [
  "game-dev",
  "game-art",
  "game-design",
  "audio",
  "hr",
  "media-marketing",
  "pr",
  "pm",
] as const;
export type Committee = (typeof COMMITTEES)[number];

export const LINK_KEYS = ["github", "linkedin", "itch", "portfolio", "youtube", "x"] as const;
export type LinkKey = (typeof LINK_KEYS)[number];

export const LIMITS = {
  displayName: { min: 2, max: 60 },
  headline: { min: 2, max: 80 },
  bio: { min: 1, max: 600 },
  claimRole: { min: 2, max: 80 },
  claimNote: { min: 1, max: 500 },
  orpitaRole: { min: 2, max: 60 },
  orpitaNote: { min: 1, max: 200 },
  reviewNote: { min: 1, max: 300 },
  reportDetails: { min: 1, max: 500 },
  workTitle: { min: 2, max: 80 },
  workDescription: { min: 1, max: 300 },
  maxSpecializations: 4,
  maxSeasons: 10,
  maxWorks: 12,
  urlMax: 300,
  imageUrlMax: 500,
} as const;

/** Per-user write limits (Phase 3), enforced by the rateLimits/{uid} rules. */
export const RATE_LIMIT = { maxWritesPerDay: 30 } as const;

/** Keep in sync with validSlug() in firestore.profiles.rules. */
export const SLUG_RE = /^[a-z0-9](-?[a-z0-9]){2,39}$/;

/** Hosts allowed for avatar (and later works) image links. Keep in sync with imageUrl() in the rules. */
export const IMAGE_HOST_RE =
  /^https:\/\/(i\.imgur\.com|i\.postimg\.cc|raw\.githubusercontent\.com|github\.com|img\.itch\.zone|lh3\.googleusercontent\.com)\/\S+$/;

export type ProfileStatus = "active" | "suspended";
export type ClaimStatus = "pending" | "approved" | "rejected";
export type ReportKind = "profile" | "image" | "impersonation" | "other";
/** Keep in sync with validWorkId() in the rules (same shape as validSlug). */
export const WORK_ID_RE = SLUG_RE;
export type ReportStatus = "open" | "resolved" | "dismissed";

export type ProfileLinks = Partial<Record<LinkKey, string>>;

/** Verified Orpita affiliation shown on a profile. Only an admin can set it. */
export interface OrpitaMark {
  role: string;
  committee: Committee;
  seasons?: number[];
  note?: string;
}

/** profiles/{uid} */
export interface ProfileDoc {
  displayName: string;
  slug: string;
  headline?: string;
  specializations: Specialization[];
  bio?: string;
  avatarUrl?: string;
  links?: ProfileLinks;
  status: ProfileStatus;
  /** Server timestamps. */
  createdAt: Timestamp;
  updatedAt: Timestamp;
  /** Present only after an admin approves the affiliation claim. */
  orpita?: OrpitaMark;
}

/** profiles/{uid}/works/{workId}: one work entry. Public with the parent profile. */
export interface WorkDoc {
  title: string;
  description?: string;
  link: string;
  imageUrl?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** rateLimits/{uid}: write counter, bumped in the same batch as owner writes. */
export interface RateLimitDoc {
  windowStart: Timestamp;
  count: number;
}

/** claims/{uid}: private affiliation claim. Never publicly readable. */
export interface ClaimDoc {
  role: string;
  committee?: Committee;
  seasons?: number[];
  note?: string;
  status: ClaimStatus;
  reviewedBy?: string;
  reviewNote?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** reports/{reporterUid}_{targetUid} */
export interface ReportDoc {
  targetUid: string;
  kind: ReportKind;
  details: string;
  /** Optional: the specific work entry being reported. */
  workId?: string;
  status: ReportStatus;
  createdAt: Timestamp;
  updatedAt?: Timestamp;
}

/** profiles/{uid}/private/contact: owner-only, never shown publicly by rules. */
export interface ContactDoc {
  email: string;
}
