import { initializeApp, getApps } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  getDocs,
  getFirestore,
  query,
  where,
  limit as qlimit,
} from "firebase/firestore/lite";

/**
 * Build-time reads for the static export (generateStaticParams and prerendered
 * first paint). Runs in Node during `next build` only; the live pages refetch
 * client-side on mount, so this never has to be fresh, it only has to be safe:
 * any failure returns empty data instead of breaking the build. Profiles that
 * appear after a build get their page on the next rebuild; the directory list
 * and existing profile pages refresh themselves in the browser.
 *
 * Reads the same NEXT_PUBLIC_FIREBASE_PROFILES_* env vars as the client module.
 * Public rules already allow listing active profiles, so no credentials here.
 */

const config = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_PROJECT_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_PROFILES_APP_ID,
};

const configured = (): boolean =>
  Boolean(config.apiKey && config.authDomain && config.projectId && config.appId);

const emulator = (): boolean => Boolean(process.env.NEXT_PUBLIC_FIREBASE_PROFILES_EMULATOR);
let emuWired = false;

/** Serializable profile shape for prerendering (no Firestore Timestamps). */
export interface StaticProfile {
  uid: string;
  displayName: string;
  slug: string;
  headline?: string;
  specializations: string[];
  bio?: string;
  avatarUrl?: string;
  links?: Record<string, string>;
  status: string;
  orpita?: { role: string; committee: string; seasons?: number[]; note?: string };
}

const toStatic = (uid: string, d: Record<string, unknown>): StaticProfile => {
  const p: StaticProfile = {
    uid,
    displayName: String(d.displayName ?? ""),
    slug: String(d.slug ?? ""),
    specializations: Array.isArray(d.specializations) ? (d.specializations as string[]) : [],
    status: String(d.status ?? ""),
  };
  if (typeof d.headline === "string" && d.headline) p.headline = d.headline;
  if (typeof d.bio === "string" && d.bio) p.bio = d.bio;
  if (typeof d.avatarUrl === "string" && d.avatarUrl) p.avatarUrl = d.avatarUrl;
  if (d.links && typeof d.links === "object") p.links = d.links as Record<string, string>;
  if (d.orpita && typeof d.orpita === "object") p.orpita = d.orpita as StaticProfile["orpita"];
  return p;
};

async function withBuildDb<T>(fn: (db: ReturnType<typeof getFirestore>) => Promise<T>, fallback: T): Promise<T> {
  if (!configured()) return fallback;
  const name = "profiles-build";
  const app = getApps().find((a) => a.name === name) ?? initializeApp(config, name);
  const db = getFirestore(app);
  // Emulator builds read the local suite, so e2e runs get real static params too.
  if (emulator() && !emuWired) {
    emuWired = true;
    connectFirestoreEmulator(db, "127.0.0.1", 8085);
  }
  try {
    return await fn(db);
  } catch {
    return fallback;
  }
}

/** All active profiles, for the directory prerender and [slug] static params. */
export const fetchActiveProfiles = (): Promise<StaticProfile[]> =>
  withBuildDb(async (db) => {
    const snap = await getDocs(query(collection(db, "profiles"), where("status", "==", "active")));
    const out: StaticProfile[] = [];
    snap.forEach((d) => out.push(toStatic(d.id, d.data())));
    out.sort((a, b) => a.displayName.localeCompare(b.displayName));
    return out;
  }, []);

/** One active profile by slug, for the profile page prerender. */
export const fetchProfileBySlug = (slug: string): Promise<StaticProfile | null> =>
  withBuildDb(async (db) => {
    const snap = await getDocs(
      query(collection(db, "profiles"), where("slug", "==", slug), where("status", "==", "active"), qlimit(1)),
    );
    const d = snap.docs[0];
    return d ? toStatic(d.id, d.data()) : null;
  }, null);
