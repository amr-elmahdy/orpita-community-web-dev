import { initializeAppCheck, ReCaptchaEnterpriseProvider } from "firebase/app-check";
import type { FirebaseApp } from "firebase/app";

let initialized = false;

/** Initialize before Auth/Firestore. Missing key leaves the pre-enforcement site working. */
export function setupAppCheck(app: FirebaseApp): void {
  if (initialized || typeof window === "undefined") return;
  const key = process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY?.trim();
  if (!key || process.env.NEXT_PUBLIC_FIREBASE_EMULATOR) return;

  // Only local, non-production development can generate a debug token.
  // Register the generated token privately in Firebase; never put a token in NEXT_PUBLIC_*.
  const local = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
  if (process.env.NODE_ENV !== "production" && local && process.env.NEXT_PUBLIC_APPCHECK_DEBUG === "true") {
    (globalThis as typeof globalThis & { FIREBASE_APPCHECK_DEBUG_TOKEN?: boolean }).FIREBASE_APPCHECK_DEBUG_TOKEN = true;
  }

  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaEnterpriseProvider(key),
      isTokenAutoRefreshEnabled: true,
    });
    initialized = true;
  } catch {
    // Do not crash the page if local storage or App Check initialization is unavailable.
    // Enforcement, when explicitly enabled later, still rejects invalid/missing tokens on the backend.
    console.warn("App Check could not initialize. Protected Firebase requests may be unavailable.");
  }
}
