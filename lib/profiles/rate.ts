/**
 * Member profiles (Phase 3): per-user write rate limits.
 *
 * The rules require every owner write to profiles/{uid} and
 * profiles/{uid}/works/{workId} to bump rateLimits/{uid} in the SAME batch
 * (max 30 writes per 24h window; admin writes are exempt). Always write member
 * edits through a batch that includes bumpRateLimit, e.g.:
 *
 *   const b = writeBatch(db);
 *   await bumpRateLimit(db, b, uid);
 *   b.update(doc(db, "profiles", uid), { displayName, updatedAt: serverTimestamp() });
 *   await b.commit();
 */

import { doc, getDoc, serverTimestamp, type Firestore, type WriteBatch } from "firebase/firestore";
import { RATE_LIMIT } from "./model";

export { RATE_LIMIT };

/**
 * Add the rate-counter bump to a batch. Reads the current counter first, so
 * call this once per batch, before commit. Within a 24h window the count
 * increments; after it, a new window starts.
 */
export async function bumpRateLimit(db: Firestore, batch: WriteBatch, uid: string): Promise<void> {
  const ref = doc(db, "rateLimits", uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    batch.set(ref, { windowStart: serverTimestamp(), count: 1 });
    return;
  }
  const data = snap.data() as { windowStart: { toMillis(): number }; count: number };
  const windowMs = 24 * 60 * 60 * 1000;
  if (Date.now() < data.windowStart.toMillis() + windowMs) {
    batch.update(ref, { count: data.count + 1 });
  } else {
    batch.set(ref, { windowStart: serverTimestamp(), count: 1 });
  }
}
