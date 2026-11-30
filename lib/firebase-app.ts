import { setupAppCheck } from "./app-check";
import { initializeApp, getApps } from "firebase/app";
import { browserLocalPersistence, connectAuthEmulator, getAuth, indexedDBLocalPersistence, initializeAuth, signInAnonymously, type Auth, type User } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

let wired = false;
let authInstance: Auth | null = null;
/**
 * The shared Auth instance, with explicit local persistence (IndexedDB, then localStorage) so the anonymous
 * account survives restarts of the browser. Falls back to the default instance if Auth was already created.
 */
function authOf(a: ReturnType<typeof initializeApp>): Auth {
  if (authInstance) return authInstance;
  try {
    authInstance = initializeAuth(a, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
  } catch {
    authInstance = getAuth(a);
  }
  return authInstance;
}
/** The shared Firebase app (ratings and comments). */
export const app = () => {
  const a = getApps()[0] ?? initializeApp(config);
  setupAppCheck(a);
  // Local testing only: point at the Firebase emulators when this build flag is set.
  if (!wired && process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) {
    wired = true;
    connectAuthEmulator(authOf(a), "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(getFirestore(a), "127.0.0.1", 8085);
  }
  return a;
};

/**
 * The visitor who is already signed in (restored from storage), or null. Never creates an account, so reading
 * "did I already rate or comment" on page load does not add an anonymous user.
 */
export async function existingUser(): Promise<User | null> {
  const auth = authOf(app());
  await auth.authStateReady();
  return auth.currentUser;
}

/** Anonymous sign-in, only for the moment a visitor actually rates, comments or votes on a comment. The uid is the visitor's identity for one-rating, one-comment and one-vote rules. */
export async function signedIn(): Promise<User> {
  // Best effort: ask the browser not to evict this site's storage, so the anonymous account is kept.
  try {
    void navigator.storage?.persist?.().catch(() => {});
  } catch {
    /* not supported, ignore */
  }
  const auth = authOf(app());
  // Wait for the saved session to load first, so a returning visitor keeps their account instead of getting a new one.
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  return (await signInAnonymously(auth)).user;
}
