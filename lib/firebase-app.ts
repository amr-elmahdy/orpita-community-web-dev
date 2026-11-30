import { initializeApp, getApps } from "firebase/app";
import { connectAuthEmulator, getAuth, onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let wired = false;
/** The shared Firebase app (ratings and comments). */
export const app = () => {
  const a = getApps()[0] ?? initializeApp(config);
  // Local testing only: point at the Firebase emulators when this build flag is set.
  if (!wired && process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) {
    wired = true;
    connectAuthEmulator(getAuth(a), "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(getFirestore(a), "127.0.0.1", 8085);
  }
  return a;
};

/**
 * The visitor who is already signed in (restored from storage), or null. Never creates an account, so reading
 * "did I already rate or comment" on page load does not add an anonymous user.
 */
export async function existingUser(): Promise<User | null> {
  const auth = getAuth(app());
  await auth.authStateReady();
  return auth.currentUser;
}

/** Anonymous sign-in, only for the moment a visitor actually rates, comments or votes on a comment. The uid is the visitor's identity for one-rating, one-comment and one-vote rules. */
export function signedIn(): Promise<User> {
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
