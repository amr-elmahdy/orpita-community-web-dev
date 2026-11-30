import { doc, getDoc, getFirestore, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import { app, existingUser, signedIn } from "../firebase-app";
import type { GeneralRatings, NewRating, RatingsSource } from "./general";

const num = (v: unknown) => (typeof v === "number" && isFinite(v) ? v : 0);
const KEYS = ["fun", "gameplay", "creativity", "audio", "visuals"] as const;

/**
 * Firestore-backed ratings (version 2 data).
 *   games/{slug}               aggregate: c (count) and t_<category> (sums). Older fields (n, s_*) are ignored.
 *   games/{slug}/votes/{uid}   one rating per visitor, with a server timestamp createdAt.
 */
export const firebaseSource: RatingsSource = {
  async get(slug) {
    const snap = await getDoc(doc(getFirestore(app()), "games", slug));
    if (!snap.exists()) return null;
    const d = snap.data();
    const c = num(d.c);
    if (c < 1) return null;
    const averages = {} as GeneralRatings["averages"];
    for (const k of KEYS) averages[k] = num(d[`t_${k}`]) / c;
    return { count: c, averages };
  },

  async hasRated(slug) {
    const user = await existingUser();
    if (!user) return false;
    const snap = await getDoc(doc(getFirestore(app()), "games", slug, "votes", user.uid));
    return snap.exists();
  },

  async submit(slug, r: NewRating) {
    const user = await signedIn();
    const db = getFirestore(app());
    const batch = writeBatch(db);
    batch.set(doc(db, "games", slug, "votes", user.uid), {
      fun: r.fun,
      gameplay: r.gameplay,
      creativity: r.creativity,
      audio: r.audio,
      visuals: r.visuals,
      createdAt: serverTimestamp(),
    });
    batch.set(
      doc(db, "games", slug),
      {
        c: increment(1),
        t_fun: increment(r.fun),
        t_gameplay: increment(r.gameplay),
        t_creativity: increment(r.creativity),
        t_audio: increment(r.audio),
        t_visuals: increment(r.visuals),
      },
      { merge: true },
    );
    await batch.commit();
  },
};
