import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import {
  COMMITTEES,
  IMAGE_HOST_RE,
  LIMITS,
  LINK_KEYS,
  SLUG_RE,
  SPECIALIZATIONS,
  type ClaimDoc,
  type ProfileDoc,
} from "./model";
import type { ClaimDraft, ProfileDraft } from "./draft";

/**
 * Firestore access for member profiles, written to the backend's contract
 * (lib/profiles/model.ts + firestore.profiles.rules). The rules are the
 * enforcement; these client checks turn honest mistakes into clear messages
 * instead of permission-denied errors.
 */

const profileRef = (db: Firestore, uid: string) => doc(db, "profiles", uid);
const slugRef = (db: Firestore, slug: string) => doc(db, "slugs", slug);
const claimRef = (db: Firestore, uid: string) => doc(db, "claims", uid);
const contactRef = (db: Firestore, uid: string) => doc(collection(profileRef(db, uid), "private"), "contact");

/** What the edit page reads: a profile without its server timestamps. */
export type ProfileView = Omit<ProfileDoc, "createdAt" | "updatedAt">;
export type ClaimView = Omit<ClaimDoc, "createdAt" | "updatedAt">;

/* ---------- validation (mirrors the rules) ---------- */

export const slugOk = (slug: string): boolean => SLUG_RE.test(slug);

/** Turn a display name into a slug starting point. */
export const suggestSlug = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, 40);

const httpsOk = (url: string): boolean => /^https:\/\/\S+$/.test(url) && url.length <= LIMITS.urlMax;

export function validateDraft(d: ProfileDraft, isCreate: boolean): string | null {
  const name = d.displayName.trim();
  if (name.length < LIMITS.displayName.min) return "Add your name (at least 2 characters).";
  if (name.length > LIMITS.displayName.max) return `Name is too long (max ${LIMITS.displayName.max}).`;
  if (isCreate && !slugOk(d.slug))
    return "Profile URL needs 3-40 characters: lowercase letters and numbers, single dashes between them.";
  if (d.specializations.length < 1 || d.specializations.length > LIMITS.maxSpecializations)
    return `Pick 1-${LIMITS.maxSpecializations} specializations.`;
  for (const s of d.specializations) if (!SPECIALIZATIONS.includes(s)) return "Pick specializations from the list.";
  const headline = d.headline.trim();
  if (headline && headline.length < LIMITS.headline.min) return "Headline needs at least 2 characters (or leave it empty).";
  if (headline.length > LIMITS.headline.max) return `Headline is too long (max ${LIMITS.headline.max}).`;
  if (d.bio.trim().length > LIMITS.bio.max) return `Bio is too long (max ${LIMITS.bio.max}).`;
  const avatar = d.avatarUrl.trim();
  if (avatar && (avatar.length > LIMITS.imageUrlMax || !IMAGE_HOST_RE.test(avatar)))
    return "Photo must be an https image link on an allowed host: imgur, postimages, GitHub or itch.";
  for (const [k, url] of Object.entries(d.links)) {
    if (!(LINK_KEYS as readonly string[]).includes(k)) return "Unknown link type.";
    if (url && url.trim() && !httpsOk(url.trim())) return "Links must start with https:// (max 300 characters).";
  }
  return null;
}

export function validateClaim(c: ClaimDraft): string | null {
  const role = c.role.trim();
  if (role.length < LIMITS.claimRole.min || role.length > LIMITS.claimRole.max)
    return `Your role needs ${LIMITS.claimRole.min}-${LIMITS.claimRole.max} characters.`;
  if (c.committee && !COMMITTEES.includes(c.committee)) return "Pick a committee from the list.";
  if (c.seasons.length > LIMITS.maxSeasons) return "Too many seasons.";
  for (const s of c.seasons) if (!Number.isInteger(s) || s < 1) return "Pick seasons from the list.";
  if (c.note.trim().length > LIMITS.claimNote.max) return `Note is too long (max ${LIMITS.claimNote.max}).`;
  return null;
}

export const emailOk = (v: string): boolean => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) && v.length <= 200;

/* ---------- reads ---------- */

export async function loadProfile(db: Firestore, uid: string): Promise<ProfileView | null> {
  const snap = await getDoc(profileRef(db, uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    displayName: String(d.displayName ?? ""),
    slug: String(d.slug ?? ""),
    specializations: Array.isArray(d.specializations)
      ? d.specializations.filter((s): s is ProfileDoc["specializations"][number] =>
          (SPECIALIZATIONS as readonly string[]).includes(s),
        )
      : [],
    ...(typeof d.headline === "string" ? { headline: d.headline } : {}),
    ...(typeof d.bio === "string" ? { bio: d.bio } : {}),
    ...(typeof d.avatarUrl === "string" ? { avatarUrl: d.avatarUrl } : {}),
    ...(typeof d.links === "object" && d.links ? { links: d.links } : {}),
    status: d.status === "suspended" ? "suspended" : "active",
    ...(typeof d.orpita === "object" && d.orpita ? { orpita: d.orpita } : {}),
  };
}

export async function loadClaim(db: Firestore, uid: string): Promise<ClaimView | null> {
  const snap = await getDoc(claimRef(db, uid));
  if (!snap.exists()) return null;
  const d = snap.data();
  return {
    role: String(d.role ?? ""),
    ...(typeof d.committee === "string" && (COMMITTEES as readonly string[]).includes(d.committee)
      ? { committee: d.committee as ClaimView["committee"] }
      : {}),
    ...(Array.isArray(d.seasons) ? { seasons: d.seasons.filter((s) => Number.isInteger(s)) } : {}),
    ...(typeof d.note === "string" && d.note ? { note: d.note } : {}),
    ...(typeof d.reviewNote === "string" && d.reviewNote ? { reviewNote: d.reviewNote } : {}),
    status: d.status === "approved" || d.status === "rejected" ? d.status : "pending",
  };
}

/** The owner-only contact email. Never rendered publicly in Phase 1. */
export async function loadContactEmail(db: Firestore, uid: string): Promise<string> {
  const snap = await getDoc(contactRef(db, uid));
  return snap.exists() ? String(snap.data().email ?? "") : "";
}

/** True when the slug is free or already belongs to this member. */
export async function slugAvailable(db: Firestore, slug: string, uid: string): Promise<boolean> {
  const snap = await getDoc(slugRef(db, slug));
  return !snap.exists() || snap.data().uid === uid;
}

/* ---------- writes ---------- */

/**
 * Editable fields as a write payload. Optional fields the member cleared are
 * REMOVED on update (deleteField), because the contract marks them optional and
 * absent satisfies every rule shape; on create (a plain set, which cannot hold
 * deleteField) they are simply left out.
 */
const draftData = (d: ProfileDraft, forCreate: boolean): Record<string, unknown> => {
  const data: Record<string, unknown> = {
    displayName: d.displayName.trim(),
    specializations: d.specializations,
    updatedAt: serverTimestamp(),
  };
  const opt = (v: string) => {
    const t = v.trim();
    if (t) return t;
    return forCreate ? undefined : deleteField();
  };
  const headline = opt(d.headline);
  if (headline !== undefined) data.headline = headline;
  const bio = opt(d.bio);
  if (bio !== undefined) data.bio = bio;
  const avatarUrl = opt(d.avatarUrl);
  if (avatarUrl !== undefined) data.avatarUrl = avatarUrl;
  const links: Record<string, string> = {};
  for (const [k, url] of Object.entries(d.links)) if (url && url.trim()) links[k] = url.trim();
  data.links = links;
  return data;
};

/**
 * Create a profile: ONE batch that writes profiles/{uid} and reserves
 * slugs/{slug}, exactly as the rules demand. The slug is immutable afterwards.
 */
export async function createProfile(db: Firestore, uid: string, draft: ProfileDraft): Promise<void> {
  const batch = writeBatch(db);
  batch.set(profileRef(db, uid), {
    ...draftData(draft, true),
    slug: draft.slug,
    status: "active",
    createdAt: serverTimestamp(),
  });
  batch.set(slugRef(db, draft.slug), { uid, createdAt: serverTimestamp() });
  await batch.commit();
}

/** Owner update: editable fields only, updatedAt on every write. Slug never changes. */
export async function updateProfile(db: Firestore, uid: string, draft: ProfileDraft): Promise<void> {
  await setDoc(profileRef(db, uid), draftData(draft, false), { merge: true });
}

/** Delete the profile and release its slug, in one batch. */
export async function deleteProfile(db: Firestore, uid: string, slug: string): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(profileRef(db, uid));
  batch.delete(slugRef(db, slug));
  await batch.commit();
}

/** Save the owner-only contact email; an empty field removes the document. */
export async function saveContactEmail(db: Firestore, uid: string, email: string): Promise<void> {
  const v = email.trim();
  if (!v) {
    await deleteDoc(contactRef(db, uid)).catch(() => {});
    return;
  }
  await setDoc(contactRef(db, uid), { email: v });
}

/** Submit a claim, or edit it while it is still pending. Always lands pending. */
export async function submitClaim(db: Firestore, uid: string, draft: ClaimDraft, isCreate: boolean): Promise<void> {
  const data: Record<string, unknown> = {
    role: draft.role.trim(),
    updatedAt: serverTimestamp(),
  };
  if (isCreate) {
    // validNewClaim: exact keys, both timestamps == request.time, status pending.
    data.status = "pending";
    data.createdAt = serverTimestamp();
    if (draft.committee) data.committee = draft.committee;
    if (draft.seasons.length) data.seasons = draft.seasons;
    if (draft.note.trim()) data.note = draft.note.trim();
    await setDoc(claimRef(db, uid), data);
    return;
  }
  // Owner update while pending: role/committee/seasons/note/updatedAt only.
  data.committee = draft.committee || deleteField();
  data.seasons = draft.seasons;
  data.note = draft.note.trim() || deleteField();
  await setDoc(claimRef(db, uid), data, { merge: true });
}

/** Withdraw a pending claim, or clear a rejected one (so a fresh one can be created). */
export const withdrawClaim = (db: Firestore, uid: string): Promise<void> => deleteDoc(claimRef(db, uid));

/* ---------- Phase 2: directory, reports, admin ---------- */
import { getDocs, query, updateDoc, where, limit } from "firebase/firestore";
import type {
  Committee,
  OrpitaMark,
  ReportDoc,
  ReportKind,
  ReportStatus,
} from "./model";

/**
 * Dev-project admin uid(s), same constant as adminUids() in firestore.profiles.rules.
 * Used ONLY to gate the admin UI; the rules do the real enforcement.
 */
export const ADMIN_UIDS: readonly string[] = ["yvfvLo3dovasLhfNzwYsZAtH9oh1"];
export const isAdminUid = (uid: string | undefined): boolean => Boolean(uid && ADMIN_UIDS.includes(uid));

/** One card/row in the directory: the public profile plus its owner uid. */
export type DirectoryProfile = ProfileView & { uid: string };

/** Public directory: every active profile. The rules scope list reads to status == active. */
export async function listActiveProfiles(db: Firestore): Promise<DirectoryProfile[]> {
  const snap = await getDocs(query(collection(db, "profiles"), where("status", "==", "active")));
  const out: DirectoryProfile[] = [];
  snap.forEach((d) => {
    const { createdAt: _c, updatedAt: _u, ...rest } = d.data() as ProfileDoc;
    out.push({ ...rest, uid: d.id });
  });
  out.sort((a, b) => a.displayName.localeCompare(b.displayName));
  return out;
}

/** One active profile by slug, for the public profile page. */
export async function getProfileBySlug(db: Firestore, slug: string): Promise<DirectoryProfile | null> {
  const snap = await getDocs(
    query(collection(db, "profiles"), where("slug", "==", slug), where("status", "==", "active"), limit(1)),
  );
  const d = snap.docs[0];
  if (!d) return null;
  const { createdAt: _c, updatedAt: _u, ...rest } = d.data() as ProfileDoc;
  return { ...rest, uid: d.id };
}

/* ---------- reports ---------- */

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

/**
 * File an abuse report. One report per reporter per profile: the document id
 * is reporterUid_targetUid, so a second report fails and the UI shows that.
 */
export async function submitReport(
  db: Firestore,
  reporterUid: string,
  targetUid: string,
  kind: ReportKind,
  details: string,
): Promise<void> {
  await setDoc(doc(db, "reports", `${reporterUid}_${targetUid}`), {
    targetUid,
    kind,
    details: details.trim(),
    status: "open",
    createdAt: serverTimestamp(),
  });
}

/* ---------- admin (Amr's uid only; the rules enforce it) ---------- */

export type AdminClaim = ClaimDoc & { uid: string };
export type AdminReport = ReportDoc & { id: string };
export type AdminProfile = ProfileView & { uid: string };

export async function adminListClaims(db: Firestore): Promise<AdminClaim[]> {
  const snap = await getDocs(query(collection(db, "claims"), where("status", "==", "pending")));
  const out: AdminClaim[] = [];
  snap.forEach((d) => out.push({ ...(d.data() as ClaimDoc), uid: d.id }));
  return out;
}

export async function adminListReports(db: Firestore): Promise<AdminReport[]> {
  const snap = await getDocs(query(collection(db, "reports"), where("status", "==", "open")));
  const out: AdminReport[] = [];
  snap.forEach((d) => out.push({ ...(d.data() as ReportDoc), id: d.id }));
  return out;
}

/** Admin sees every profile, including suspended ones. */
export async function adminListProfiles(db: Firestore): Promise<AdminProfile[]> {
  const snap = await getDocs(collection(db, "profiles"));
  const out: AdminProfile[] = [];
  snap.forEach((d) => {
    const { createdAt: _c, updatedAt: _u, ...rest } = d.data() as ProfileDoc;
    out.push({ ...rest, uid: d.id });
  });
  out.sort((a, b) => a.displayName.localeCompare(b.displayName));
  return out;
}

export function validateOrpitaMark(mark: OrpitaMark): string | null {
  const role = mark.role.trim();
  if (role.length < LIMITS.orpitaRole.min || role.length > LIMITS.orpitaRole.max)
    return `Role needs ${LIMITS.orpitaRole.min}-${LIMITS.orpitaRole.max} characters.`;
  if (!COMMITTEES.includes(mark.committee as Committee)) return "Pick a committee.";
  if (mark.note !== undefined && mark.note.trim() !== "") {
    const n = mark.note.trim().length;
    if (n < LIMITS.orpitaNote.min || n > LIMITS.orpitaNote.max)
      return `Note needs ${LIMITS.orpitaNote.min}-${LIMITS.orpitaNote.max} characters, or leave it empty.`;
  }
  if (mark.seasons && (mark.seasons.length < 1 || mark.seasons.length > LIMITS.maxSeasons)) return "Seasons list is too long.";
  return null;
}

export const validateReviewNote = (note: string): string | null => {
  const n = note.trim().length;
  if (n < LIMITS.reviewNote.min || n > LIMITS.reviewNote.max)
    return `Review note needs ${LIMITS.reviewNote.min}-${LIMITS.reviewNote.max} characters.`;
  return null;
};

/**
 * Approve an affiliation claim. The rules require the claim approval and the
 * public orpita mark on the profile to land in ONE batch, so both go together.
 */
export async function adminApproveClaim(
  db: Firestore,
  uid: string,
  mark: OrpitaMark,
  reviewNote: string,
  adminUid: string,
): Promise<void> {
  const clean: OrpitaMark = { role: mark.role.trim(), committee: mark.committee };
  if (mark.seasons && mark.seasons.length) clean.seasons = mark.seasons;
  if (mark.note && mark.note.trim()) clean.note = mark.note.trim();
  const batch = writeBatch(db);
  batch.update(claimRef(db, uid), {
    status: "approved",
    reviewedBy: adminUid,
    reviewNote: reviewNote.trim(),
    updatedAt: serverTimestamp(),
  });
  batch.update(profileRef(db, uid), { orpita: clean, updatedAt: serverTimestamp() });
  await batch.commit();
}

export async function adminRejectClaim(
  db: Firestore,
  uid: string,
  reviewNote: string,
  adminUid: string,
): Promise<void> {
  await updateDoc(claimRef(db, uid), {
    status: "rejected",
    reviewedBy: adminUid,
    reviewNote: reviewNote.trim(),
    updatedAt: serverTimestamp(),
  });
}

/** Hide (suspend) or restore a profile. */
export const adminSetProfileStatus = (db: Firestore, uid: string, status: "active" | "suspended"): Promise<void> =>
  updateDoc(profileRef(db, uid), { status, updatedAt: serverTimestamp() });

export const adminSetReportStatus = (db: Firestore, reportId: string, status: ReportStatus): Promise<void> =>
  updateDoc(doc(db, "reports", reportId), { status, updatedAt: serverTimestamp() });
