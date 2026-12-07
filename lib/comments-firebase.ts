import { collection, doc, getDoc, getDocs, getFirestore, increment, limit, orderBy, query, runTransaction, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { app, existingUser, signedIn } from "./firebase-app";
import { commentLifecycleEnabled, type CommentsApi, type GameComment } from "./comments";
import { asNumber } from "./format";

/** A comments key is a game slug, or "article:<slug>" for an article. They live in separate top-level collections so they never mix. */
const root = (key: string): [string, string] => (key.startsWith("article:") ? ["articles", key.slice(8)] : ["games", key]);

/**
 * Each visitor has one marker per page: commenters/{uid} = { cid, n, active }. The first comment's document id is the
 * visitor id (also how older comments are keyed), later ones are <uid>_<n>. A new comment is only allowed when the marker
 * says the previous one is hidden, so a visitor never has two visible comments, and a new comment starts with no reactions.
 */
const commentId = (uid: string, n: number) => (n === 1 ? uid : `${uid}_${n}`);

/** The visitor's current comment id on this page, or null. Handles comments written before markers existed. */
async function ownCommentId(db: ReturnType<typeof getFirestore>, slug: string, uid: string): Promise<string | null> {
  const marker = await getDoc(doc(db, ...root(slug), "commenters", uid));
  if (marker.exists()) return marker.data().active === true ? String(marker.data().cid) : null;
  const old = await getDoc(doc(db, ...root(slug), "comments", uid));
  return old.exists() && old.data().hidden !== true ? uid : null;
}



function toComment(id: string, d: Record<string, unknown>): GameComment {
  const total = asNumber(d.total);
  return {
    id,
    version: asNumber(d.version),
    edited: asNumber(d.version) > 0,
    name: String(d.name ?? ""),
    text: String(d.text ?? ""),
    avatar: typeof d.avatar === "number" || typeof d.avatar === "string" ? d.avatar : 0,
    source: d.source === "itch_page" || d.source === "itch_jam" ? d.source : "web",
    ...(total > 0 ? { avg: total / 5 } : {}),
    ...(Array.isArray(d.thread) && d.thread.length
      ? { thread: (d.thread as Record<string, unknown>[]).map((t) => ({ by: String(t.by ?? ""), team: t.team === true, text: String(t.text ?? "") })) }
      : {}),
    likes: asNumber(d.likes),
    dislikes: asNumber(d.dislikes),
    ...(d.hidden === true ? { hidden: true } : {}),
  };
}

export const commentsApi: CommentsApi = {
  async load(slug, top, random) {
    const db = getFirestore(app());
    const col = collection(db, ...root(slug), "comments");
    const user = await existingUser();
    const ownId = user ? await ownCommentId(db, slug, user.uid).catch(() => null) : null;
    const own = ownId ? await getDoc(doc(col, ownId)).catch(() => null) : null;
    const visible = commentLifecycleEnabled ? [where("hidden", "==", false)] : [];
    // Top by reach = likes + dislikes (the kind does not matter). Firestore cannot sort by a sum, so take the most
    // liked and the most disliked and rank the union by the sum. With the lifecycle filter on, hidden comments are
    // excluded by the query itself and a zero-reach comment can never outrank a reacted one, so no buffer is needed;
    // without it, keep a small buffer for hidden comments filtered client-side.
    const topLimit = commentLifecycleEnabled ? top : top + 3;
    const [byLikes, byDislikes] = await Promise.all([
      getDocs(query(col, ...visible, orderBy("likes", "desc"), limit(topLimit))),
      getDocs(query(col, ...visible, orderBy("dislikes", "desc"), limit(topLimit))),
    ]);
    const pool = new Map<string, GameComment>();
    for (const snap of [byLikes, byDislikes]) snap.forEach((s) => pool.set(s.id, toComment(s.id, s.data())));
    const reach = [...pool.values()]
      .filter((c) => !c.hidden && c.likes + c.dislikes > 0)
      .sort((x, y) => y.likes + y.dislikes - (x.likes + x.dislikes))
      .slice(0, top);
    const picked = new Map<string, GameComment>(reach.map((c) => [c.id, c]));
    // Random picks: each comment stores r in [0,1). Take the next ones after a random point, wrapping around.
    // The window is exactly random + top: at most `top` of them repeat the top picks, so `random` fresh ones remain.
    const x = Math.random();
    const ask = random + top;
    let rs = await getDocs(query(col, ...visible, where("r", ">=", x), orderBy("r"), limit(ask)));
    if (rs.size < ask) {
      const more = await getDocs(query(col, ...visible, where("r", "<", x), orderBy("r"), limit(ask - rs.size)));
      const all = [...rs.docs, ...more.docs];
      rs = { docs: all } as typeof rs;
    }
    for (const s of rs.docs) {
      if (picked.size >= top + random) break;
      if (picked.has(s.id)) continue;
      const c = toComment(s.id, s.data());
      if (c.hidden) continue;
      picked.set(s.id, c);
    }
    // Top 3 by reach first, the rest in a random order.
    const all = [...picked.values()];
    const rest = all.slice(reach.length);
    for (let i = rest.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const a = rest[i];
      const b = rest[j];
      if (a && b) {
        rest[i] = b;
        rest[j] = a;
      }
    }
    const result = [...all.slice(0, reach.length), ...rest];
    if (own?.exists() && own.data().hidden !== true) {
      return [{ ...toComment(own.id, own.data()), own: true }, ...result.filter(c => c.id !== own.id)];
    }
    return result;
  },

  async hasCommented(slug) {
    const user = await existingUser();
    if (!user) return false;
    const db = getFirestore(app());
    if (!commentLifecycleEnabled) return (await getDoc(doc(db, ...root(slug), "comments", user.uid))).exists();
    return (await ownCommentId(db, slug, user.uid)) !== null;
  },

  async post(slug, c) {
    const user = await signedIn();
    const db = getFirestore(app());
    const isArticle = slug.startsWith("article:");
    let total = 0;
    if (!isArticle) {
      const vote = await getDoc(doc(db, "games", slug, "votes", user.uid));
      if (!vote.exists()) throw new Error("rate-first");
      const v = vote.data();
      total = asNumber(v.fun) + asNumber(v.gameplay) + asNumber(v.creativity) + asNumber(v.audio) + asNumber(v.visuals);
    }
    const fresh = () => ({
      uid: user.uid,
      name: c.name,
      text: c.text,
      avatar: c.avatar,
      source: "web",
      ...(isArticle ? {} : { total }),
      likes: 0,
      dislikes: 0,
      r: Math.random(),
      createdAt: serverTimestamp(),
      ...(commentLifecycleEnabled ? { hidden: false, version: 0 } : {}),
    });
    if (!commentLifecycleEnabled) {
      const batch = writeBatch(db);
      batch.set(doc(db, ...root(slug), "comments", user.uid), fresh());
      await batch.commit();
      return;
    }
    const markerRef = doc(db, ...root(slug), "commenters", user.uid);
    await runTransaction(db, async tx => {
      const marker = await tx.get(markerRef);
      let n: number, update = false;
      if (marker.exists()) {
        if (marker.data().active === true) throw new Error("already-commented");
        n = asNumber(marker.data().n) + 1; update = true;
      } else {
        const old = await tx.get(doc(db, ...root(slug), "comments", user.uid));
        if (!old.exists()) n = 1;
        else if (old.data().hidden === true) n = 2; // hidden before markers existed
        else throw new Error("already-commented");
      }
      const id = commentId(user.uid, n);
      tx.set(doc(db, ...root(slug), "comments", id), fresh());
      const next = { cid: id, n, active: true, updatedAt: serverTimestamp() };
      if (update) tx.update(markerRef, next); else tx.set(markerRef, next);
    });
  },

  async myVote(slug, id) {
    const user = await existingUser();
    if (!user) return 0;
    const d = await getDoc(doc(getFirestore(app()), ...root(slug), "comments", id, "votes", user.uid));
    return d.exists() && (d.data().v === 1 || d.data().v === -1) ? d.data().v : 0;
  },

  async edit(slug, id, changes) {
    if (!commentLifecycleEnabled) throw new Error("not-enabled");
    await changeOwnComment(slug, id, changes);
  },
  async remove(slug, id) {
    if (!commentLifecycleEnabled) throw new Error("not-enabled");
    await changeOwnComment(slug, id, { hidden: true });
  },
  async vote(slug, id, _prev, next) {
    const user = await signedIn();
    const db = getFirestore(app());
    const vref = doc(db, ...root(slug), "comments", id, "votes", user.uid);
    await runTransaction(db, async tx => {
      const snap = await tx.get(vref);
      const prev = snap.exists() ? snap.data().v as 1 | -1 : 0;
      if (prev === next) return;
      if (next === 0) tx.delete(vref);
      else if (prev === 0) tx.set(vref, { v: next, createdAt: serverTimestamp() });
      else tx.update(vref, { v: next });
      const dl = (next === 1 ? 1 : 0) - (prev === 1 ? 1 : 0);
      const dd = (next === -1 ? 1 : 0) - (prev === -1 ? 1 : 0);
      tx.update(doc(db, ...root(slug), "comments", id), {
        ...(dl ? { likes: increment(dl) } : {}),
        ...(dd ? { dislikes: increment(dd) } : {}),
      });
    });
  },
};

async function changeOwnComment(slug: string, id: string, changes: { name: string; text: string; avatar: number } | { hidden: true }) {
  const user = await signedIn();
  const db = getFirestore(app()), ref = doc(db, ...root(slug), "comments", id);
  const markerRef = doc(db, ...root(slug), "commenters", user.uid);
  await runTransaction(db, async tx => {
    const snap = await tx.get(ref);
    const marker = "hidden" in changes ? await tx.get(markerRef) : null;
    if (!snap.exists() || snap.data().hidden === true || snap.data().uid !== user.uid) throw new Error("comment-unavailable");
    const old = snap.data(), version = asNumber(old.version) + 1;
    if (!("hidden" in changes) && old.name === changes.name && old.text === changes.text && old.avatar === changes.avatar) return;
    tx.set(doc(ref, "history", String(version)), { snapshot: old, savedAt: serverTimestamp() });
    tx.update(ref, { ...changes, version, updatedAt: serverTimestamp() });
    if (marker) {
      // Hiding also marks the visitor as free to write a new comment. Older comments (no marker yet) get marker number 1.
      const next = { cid: id, n: marker.exists() ? asNumber(marker.data().n) : 1, active: false, updatedAt: serverTimestamp() };
      if (marker.exists()) tx.update(markerRef, next); else tx.set(markerRef, next);
    }
  });
}
