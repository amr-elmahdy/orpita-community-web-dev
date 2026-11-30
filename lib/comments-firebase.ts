import { collection, doc, getDoc, getDocs, getFirestore, increment, limit, orderBy, query, runTransaction, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { app, existingUser, signedIn } from "./firebase-app";
import { commentLifecycleEnabled, type CommentsApi, type GameComment } from "./comments";

/** A comments key is a game slug, or "article:<slug>" for an article. They live in separate top-level collections so they never mix. */
const root = (key: string): [string, string] => (key.startsWith("article:") ? ["articles", key.slice(8)] : ["games", key]);

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : 0);

function toComment(id: string, d: Record<string, unknown>): GameComment {
  const total = num(d.total);
  return {
    id,
    version: num(d.version),
    edited: num(d.version) > 0,
    name: String(d.name ?? ""),
    text: String(d.text ?? ""),
    avatar: typeof d.avatar === "number" || typeof d.avatar === "string" ? d.avatar : 0,
    source: d.source === "itch_page" || d.source === "itch_jam" ? d.source : "web",
    ...(total > 0 ? { avg: total / 5 } : {}),
    ...(Array.isArray(d.thread) && d.thread.length
      ? { thread: (d.thread as Record<string, unknown>[]).map((t) => ({ by: String(t.by ?? ""), team: t.team === true, text: String(t.text ?? "") })) }
      : {}),
    likes: num(d.likes),
    dislikes: num(d.dislikes),
    ...(d.hidden === true ? { hidden: true } : {}),
  };
}

export const commentsApi: CommentsApi = {
  async load(slug, top, random) {
    const db = getFirestore(app());
    const col = collection(db, ...root(slug), "comments");
    const user = await existingUser();
    const own = user ? await getDoc(doc(col, user.uid)).catch(() => null) : null;
    const visible = commentLifecycleEnabled ? [where("hidden", "==", false)] : [];
    // Top by reach = likes + dislikes (the kind does not matter). Firestore cannot sort by a sum, so take the most
    // liked and the most disliked and rank the union by the sum.
    const [byLikes, byDislikes] = await Promise.all([
      getDocs(query(col, ...visible, orderBy("likes", "desc"), limit(top + 3))),
      getDocs(query(col, ...visible, orderBy("dislikes", "desc"), limit(top + 3))),
    ]);
    const pool = new Map<string, GameComment>();
    for (const snap of [byLikes, byDislikes]) snap.forEach((s) => pool.set(s.id, toComment(s.id, s.data())));
    const reach = [...pool.values()]
      .filter((c) => !c.hidden && c.likes + c.dislikes > 0)
      .sort((x, y) => y.likes + y.dislikes - (x.likes + x.dislikes))
      .slice(0, top);
    const picked = new Map<string, GameComment>(reach.map((c) => [c.id, c]));
    // Random picks: each comment stores r in [0,1). Take the next ones after a random point, wrapping around.
    const x = Math.random();
    const ask = random + top + 3;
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
      [rest[i], rest[j]] = [rest[j], rest[i]];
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
    const d = await getDoc(doc(getFirestore(app()), ...root(slug), "comments", user.uid));
    // A hidden (deleted) comment does not count: the visitor can post a new one.
    return d.exists() && d.data().hidden !== true;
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
      total = num(v.fun) + num(v.gameplay) + num(v.creativity) + num(v.audio) + num(v.visuals);
    }
    const ref = doc(db, ...root(slug), "comments", user.uid);
    if (commentLifecycleEnabled) {
      // The comment document id is the visitor's id, so a visitor has exactly one document per page. After a delete
      // it stays hidden; posting again turns that same document visible with the new text, keeping a history snapshot.
      const reposted = await runTransaction(db, async tx => {
        const snap = await tx.get(ref);
        if (!snap.exists()) return false;
        const old = snap.data();
        if (old.hidden !== true) throw new Error("already-commented");
        if (old.text === c.text) throw new Error("same-text");
        const version = num(old.version) + 1;
        tx.set(doc(ref, "history", String(version)), { snapshot: old, savedAt: serverTimestamp() });
        tx.update(ref, { name: c.name, text: c.text, avatar: c.avatar, hidden: false, version, updatedAt: serverTimestamp() });
        return true;
      });
      if (reposted) return;
    }
    const batch = writeBatch(db);
    batch.set(ref, {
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
    await batch.commit();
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
  if (id !== user.uid) throw new Error("not-owner");
  const db = getFirestore(app()), ref = doc(db, ...root(slug), "comments", id);
  await runTransaction(db, async tx => {
    const snap = await tx.get(ref);
    if (!snap.exists() || snap.data().hidden === true) throw new Error("comment-unavailable");
    const old = snap.data(), version = num(old.version) + 1;
    if (!("hidden" in changes) && old.name === changes.name && old.text === changes.text && old.avatar === changes.avatar) return;
    tx.set(doc(ref, "history", String(version)), { snapshot: old, savedAt: serverTimestamp() });
    tx.update(ref, { ...changes, version, updatedAt: serverTimestamp() });
  });
}
