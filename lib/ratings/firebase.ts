import { initializeApp, getApps } from "firebase/app";
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { connectFirestoreEmulator, doc, getDoc, getFirestore, increment, serverTimestamp, writeBatch } from "firebase/firestore";
import type { GeneralRatings, NewRating, RatingsSource } from "./general";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let wired = false;
const app = () => {
  const a = getApps()[0] ?? initializeApp(config);
  // Local testing only: point at the Firebase emulators when this build flag is set.
  if (!wired && process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) {
    wired = true;
    connectAuthEmulator(getAuth(a), "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(getFirestore(a), "127.0.0.1", 8085);
  }
  return a;
};

function signedIn(): Promise<User> {
  const auth = getAuth(app());
  if (auth.currentUser) return Promise.resolve(auth.currentUser);
  return new Promise((resolve, reject) => {
    const off = onAuthStateChanged(auth, (u) => {
      if (u) {
        off();
        resolve(u);
      }
    });
    signInAnonymously(auth).catch((e) => {
      off();
      reject(e);
    });
  });
}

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
    const user = await signedIn();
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
