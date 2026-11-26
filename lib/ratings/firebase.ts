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

/** Firestore-backed ratings. Aggregate lives in games/{slug}; one rating per visitor in games/{slug}/ratings/{uid}. */
export const firebaseSource: RatingsSource = {
  async get(slug) {
    const snap = await getDoc(doc(getFirestore(app()), "games", slug));
    if (!snap.exists()) return null;
    const d = snap.data();
    const n = num(d.n);
    if (n < 1) return null;
    const nStory = num(d.n_story);
    const out: GeneralRatings = {
      count: n,
      averages: {
        fun: num(d.s_fun) / n,
        creativity: num(d.s_creativity) / n,
        audio: num(d.s_audio) / n,
        art: num(d.s_art) / n,
        ...(nStory > 0 ? { story: num(d.s_story) / nStory } : {}),
      },
    };
    return out;
  },

  async hasRated(slug) {
    const user = await signedIn();
    const snap = await getDoc(doc(getFirestore(app()), "games", slug, "ratings", user.uid));
    return snap.exists();
  },

  async submit(slug, r: NewRating) {
    const user = await signedIn();
    const db = getFirestore(app());
    const hasStory = typeof r.story === "number";
    const batch = writeBatch(db);
    batch.set(doc(db, "games", slug, "ratings", user.uid), {
      fun: r.fun,
      creativity: r.creativity,
      audio: r.audio,
      art: r.art,
      ...(hasStory ? { story: r.story } : {}),
      createdAt: serverTimestamp(),
    });
    batch.set(
      doc(db, "games", slug),
      {
        n: increment(1),
        n_story: increment(hasStory ? 1 : 0),
        s_fun: increment(r.fun),
        s_story: increment(hasStory ? (r.story as number) : 0),
        s_creativity: increment(r.creativity),
        s_audio: increment(r.audio),
        s_art: increment(r.art),
      },
      { merge: true },
    );
    await batch.commit();
  },
};
