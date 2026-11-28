import { initializeApp, getApps, type FirebaseApp } from "firebase/app";
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import { connectAuthEmulator, getAuth, type Auth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore, type Firestore } from "firebase/firestore";

/**
 * Member profiles use their OWN Firebase project, configured separately from the
 * site's ratings/comments project (lib/firebase-app.ts). In Phase 1 this is the
 * dev project; nothing in the profiles code can touch the live project because
 * these env vars are the only config it reads. When they are absent the pages
 * render a safe "not configured" state instead of talking to any project.
 */
const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_APP_ID,
};

export const profilesConfigured = (): boolean =>
  Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

/** The project id this build talks to, for display in diagnostics. */
export const profilesProjectId = (): string => config.projectId ?? "";

const APP_NAME = "profiles";
let cached: FirebaseApp | null = null;
let wired = false;
let appCheckWired = false;

function papp(): FirebaseApp {
  if (!cached) cached = getApps().find((a) => a.name === APP_NAME) ?? initializeApp(config, APP_NAME);
  if (!wired && process.env.NEXT_PUBLIC_FIREBASE_PROFILES_EMULATOR) {
    wired = true;
    // Local testing only: the Firebase Emulator Suite. Ports match firebase.dev.json.
    connectAuthEmulator(getAuth(cached), "http://127.0.0.1:9099", { disableWarnings: true });
    connectFirestoreEmulator(getFirestore(cached), "127.0.0.1", 8085);
  }
  // App Check (reCAPTCHA Enterprise, monitor mode on the dev project) protects the
  // profiles app only. Skipped under the emulator and whenever no site key is
  // configured, so local testing keeps working without it.
  const siteKey = process.env.NEXT_PUBLIC_FIREBASE_PROFILES_APPCHECK_SITE_KEY;
  if (!appCheckWired && !wired && siteKey && typeof window !== "undefined") {
    appCheckWired = true;
    initializeAppCheck(cached, {
      provider: new ReCaptchaEnterpriseProvider(siteKey),
      isTokenAutoRefreshEnabled: true,
    });
  }
  return cached;
}

export const profilesAuth = (): Auth => getAuth(papp());
export const profilesDb = (): Firestore => getFirestore(papp());
