import { collection, doc, getDoc, getDocs, getFirestore, increment, limit, orderBy, query, serverTimestamp, where, writeBatch } from "firebase/firestore";
import { app, existingUser, signedIn } from "./firebase-app";
import type { CommentsApi, GameComment } from "./comments";

/** A comments key is a game slug, or "article:<slug>" for an article. They live in separate top-level collections so they never mix. */
const root = (key: string): [string, string] => (key.startsWith("article:") ? ["articles", key.slice(8)] : ["games", key]);

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : 0);

function toComment(id: string, d: Record<string, unknown>): GameComment {
  const total = num(d.total);
  return {
    id,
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
    // Top by reach = likes + dislikes (the kind does not matter). Firestore cannot sort by a sum, so take the most
    // liked and the most disliked and rank the union by the sum.
    const [byLikes, byDislikes] = await Promise.all([
      getDocs(query(col, orderBy("likes", "desc"), limit(top + 3))),
      getDocs(query(col, orderBy("dislikes", "desc"), limit(top + 3))),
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
    let rs = await getDocs(query(col, where("r", ">=", x), orderBy("r"), limit(ask)));
    if (rs.size < ask) {
      const more = await getDocs(query(col, where("r", "<", x), orderBy("r"), limit(ask - rs.size)));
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
    return [...all.slice(0, reach.length), ...rest];
  },

  async hasCommented(slug) {
    const user = await existingUser();
    if (!user) return false;
    return (await getDoc(doc(getFirestore(app()), ...root(slug), "comments", user.uid))).exists();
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
    const batch = writeBatch(db);
    batch.set(doc(db, ...root(slug), "comments", user.uid), {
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
    });
    await batch.commit();
  },

  async myVote(slug, id) {
    const user = await existingUser();
    if (!user) return 0;
    const d = await getDoc(doc(getFirestore(app()), ...root(slug), "comments", id, "votes", user.uid));
    return d.exists() && (d.data().v === 1 || d.data().v === -1) ? d.data().v : 0;
  },

  async vote(slug, id, prev, next) {
    if (prev === next) return;
    const user = await signedIn();
    const db = getFirestore(app());
    const batch = writeBatch(db);
    const vref = doc(db, ...root(slug), "comments", id, "votes", user.uid);
    if (prev === 0) batch.set(vref, { v: next, createdAt: serverTimestamp() });
    else if (next === 0) batch.delete(vref);
    else batch.update(vref, { v: next });
    const dl = (next === 1 ? 1 : 0) - (prev === 1 ? 1 : 0);
    const dd = (next === -1 ? 1 : 0) - (prev === -1 ? 1 : 0);
    batch.update(doc(db, ...root(slug), "comments", id), {
      ...(dl ? { likes: increment(dl) } : {}),
      ...(dd ? { dislikes: increment(dd) } : {}),
    });
    await batch.commit();
  },
};
