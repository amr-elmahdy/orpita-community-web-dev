/**
 * Member profiles (Phase 2): admin data layer.
 *
 * Used by the admin page with the signed-in admin's Firebase Auth session
 * (lib/profiles/firebase.ts). The Firestore rules are the enforcement
 * (firestore.profiles.rules): every function here maps to one allowed write
 * path, so anything else fails with permission-denied. ADMIN_UIDS in the rules
 * is the source of truth for who is an admin.
 */

import {
  collection,
  deleteField,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Firestore,
} from "firebase/firestore";
import {
  LIMITS,
  type ClaimDoc,
  type Committee,
  type OrpitaMark,
  type ProfileDoc,
  type ProfileStatus,
  type ReportDoc,
  type ReportKind,
  type ReportStatus,
} from "./model";

/** What the admin page lists: docs with their ids. */
export type WithId<T> = T & { id: string };

const claimsRef = (db: Firestore) => collection(db, "claims");
const reportsRef = (db: Firestore) => collection(db, "reports");
const profilesRef = (db: Firestore) => collection(db, "profiles");

/* ---------- queues ---------- */

/** Pending affiliation claims, oldest first. Admin-only read. */
export async function listPendingClaims(db: Firestore): Promise<WithId<ClaimDoc>[]> {
  const snap = await getDocs(query(claimsRef(db), where("status", "==", "pending")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ClaimDoc) }));
}

/** All profiles including suspended ones, for the admin list. Admin-only read. */
export async function listAllProfiles(db: Firestore): Promise<WithId<ProfileDoc>[]> {
  const snap = await getDocs(query(profilesRef(db), orderBy("displayName")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ProfileDoc) }));
}

/** Open abuse reports, for the reports queue. Admin-only read. */
export async function listOpenReports(db: Firestore): Promise<WithId<ReportDoc>[]> {
  const snap = await getDocs(query(reportsRef(db), where("status", "==", "open")));
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as ReportDoc) }));
}

/* ---------- claim decisions ---------- */

/**
 * Build the public orpita mark from an approved claim (note is capped by the
 * rules). The rules require a committee on the mark, so when the claim has none
 * the admin must pick one.
 */
export function markFromClaim(claim: ClaimDoc, committee?: Committee): OrpitaMark {
  const resolved = claim.committee ?? committee;
  if (!resolved) throw new Error("The claim has no committee; the admin must choose one.");
  const mark: OrpitaMark = { role: claim.role, committee: resolved };
  if (claim.seasons) mark.seasons = claim.seasons;
  if (claim.note) mark.note = claim.note.slice(0, LIMITS.orpitaNote.max);
  return mark;
}

/**
 * Approve a claim: sets the claim approved AND writes the public orpita mark on
 * the profile in one batch. The rules reject an approval without the mark, so
 * these always land together.
 */
export function approveClaim(
  db: Firestore,
  adminUid: string,
  uid: string,
  mark: OrpitaMark,
  reviewNote?: string
): Promise<void> {
  const b = writeBatch(db);
  b.update(doc(claimsRef(db), uid), {
    status: "approved",
    reviewedBy: adminUid,
    ...(reviewNote ? { reviewNote } : {}),
    updatedAt: serverTimestamp(),
  });
  b.update(doc(profilesRef(db), uid), { orpita: mark, updatedAt: serverTimestamp() });
  return b.commit();
}

/** Reject a pending claim, with an optional note to the member. */
export function rejectClaim(db: Firestore, adminUid: string, uid: string, reviewNote?: string): Promise<void> {
  return updateDoc(doc(claimsRef(db), uid), {
    status: "rejected",
    reviewedBy: adminUid,
    ...(reviewNote ? { reviewNote } : {}),
    updatedAt: serverTimestamp(),
  });
}

/* ---------- profile moderation ---------- */

/** Hide ("suspended") or restore ("active") a profile. Hidden profiles vanish from public reads. */
export function setProfileStatus(db: Firestore, uid: string, status: ProfileStatus): Promise<void> {
  return updateDoc(doc(profilesRef(db), uid), { status, updatedAt: serverTimestamp() });
}

/** Set, edit, or clear (null) the verified orpita mark directly. */
export function setOrpitaMark(db: Firestore, uid: string, mark: OrpitaMark | null): Promise<void> {
  return updateDoc(doc(profilesRef(db), uid), {
    orpita: mark ?? deleteField(),
    updatedAt: serverTimestamp(),
  });
}

/* ---------- reports ---------- */

/** Resolve or dismiss a report in the queue. */
export function setReportStatus(
  db: Firestore,
  reportId: string,
  status: Exclude<ReportStatus, "open">
): Promise<void> {
  return updateDoc(doc(reportsRef(db), reportId), { status, updatedAt: serverTimestamp() });
}

/* ---------- member-facing: report a profile (used by the Phase 3 report button) ---------- */

/**
 * File an abuse report. Id is deterministic (reporter_target): one report per
 * pair. A second report for the same pair is an update, which the rules deny
 * for non-admins, so duplicates fail with permission-denied.
 */
export function submitReport(
  db: Firestore,
  reporterUid: string,
  targetUid: string,
  kind: ReportKind,
  details: string
): Promise<void> {
  return setDoc(doc(reportsRef(db), `${reporterUid}_${targetUid}`), {
    targetUid,
    kind,
    details,
    status: "open",
    createdAt: serverTimestamp(),
  });
}
