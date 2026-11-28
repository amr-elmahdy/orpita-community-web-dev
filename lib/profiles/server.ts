/**
 * Member profiles (Phase 2): build-time reads of PUBLIC profile data.
 *
 * The /members and /members/[slug] pages are statically generated. At build time
 * this module reads approved profiles straight from the Firestore REST API:
 * no SDK, no auth, no service account. The security rules make profiles/{uid}
 * listable only when status == "active", so an unauthenticated read returns
 * exactly what the public site is allowed to show - anything else never leaves
 * Firestore. This is the Spark-safe approach: no Cloud Functions, no billing.
 *
 * Env: NEXT_PUBLIC_FIREBASE_PROFILES_PROJECT_ID (the dev project until launch).
 * The REST reads need no API key: rule-allowed public reads work unauthenticated.
 */

import type { Committee, LinkKey, Specialization } from "./model";

/** Serializable public view of a profile: what a member page may render. */
export interface PublicProfile {
  uid: string;
  displayName: string;
  slug: string;
  headline?: string;
  specializations: Specialization[];
  bio?: string;
  avatarUrl?: string;
  links?: Partial<Record<LinkKey, string>>;
  /** Verified Orpita affiliation, present only after admin approval. */
  orpita?: { role: string; committee: Committee; seasons?: number[]; note?: string };
  /** ISO strings, for sitemap lastmod and "member since". */
  createdAt?: string;
  updatedAt?: string;
}

const REST = "https://firestore.googleapis.com/v1";

function projectId(): string {
  const id = process.env.NEXT_PUBLIC_FIREBASE_PROFILES_PROJECT_ID;
  if (!id)
    throw new Error(
      "NEXT_PUBLIC_FIREBASE_PROFILES_PROJECT_ID is not set; cannot build member pages."
    );
  return id;
}

type FirestoreValue = Record<string, unknown>;

function decodeValue(v: FirestoreValue): unknown {
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("timestampValue" in v) return v.timestampValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return ((v.arrayValue as { values?: FirestoreValue[] }).values ?? []).map(decodeValue);
  if ("mapValue" in v) {
    const out: Record<string, unknown> = {};
    for (const [k, val] of Object.entries((v.mapValue as { fields?: Record<string, FirestoreValue> }).fields ?? {}))
      out[k] = decodeValue(val);
    return out;
  }
  return undefined;
}

function decodeDoc(doc: { name: string; fields?: Record<string, FirestoreValue> }): PublicProfile {
  const out: Record<string, unknown> = { uid: doc.name.split("/").pop() };
  for (const [k, v] of Object.entries(doc.fields ?? {})) out[k] = decodeValue(v);
  return out as unknown as PublicProfile;
}

async function runQuery(field: string, value: string): Promise<PublicProfile[]> {
  const res = await fetch(
    `${REST}/projects/${projectId()}/databases/(default)/documents:runQuery`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: "profiles" }],
          where: {
            compositeFilter: {
              op: "AND",
              filters: [
                // Rules require the status filter on public list queries.
                { fieldFilter: { field: { fieldPath: "status" }, op: "EQUAL", value: { stringValue: "active" } } },
                ...(field
                  ? [{ fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: { stringValue: value } } }]
                  : []),
              ],
            },
          },
        },
      }),
    }
  );
  if (!res.ok)
    throw new Error(`Firestore REST query failed: ${res.status} ${await res.text()}`);
  const rows = (await res.json()) as Array<{ document?: { name: string; fields?: Record<string, FirestoreValue> } }>;
  return rows.filter((r) => r.document).map((r) => decodeDoc(r.document!));
}

/** All active profiles, for the /members browse page and the sitemap. */
export async function fetchActiveProfiles(): Promise<PublicProfile[]> {
  const profiles = await runQuery("", "");
  return profiles.sort((a, b) => a.displayName.localeCompare(b.displayName));
}

/** One active profile by slug, for /members/[slug]. Undefined when absent or not active. */
export async function fetchActiveProfileBySlug(slug: string): Promise<PublicProfile | undefined> {
  const profiles = await runQuery("slug", slug);
  return profiles[0];
}

/** Active profiles with a verified Orpita mark, for the About team cards (Phase 4). */
export async function fetchCoreMembers(): Promise<PublicProfile[]> {
  const profiles = await runQuery("", "");
  return profiles.filter((p) => p.orpita);
}

/** JSON-LD Person structured data for a profile page. */
export function personJsonLd(p: PublicProfile, origin: string): Record<string, unknown> {
  const sameAs = Object.values(p.links ?? {}).filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: p.displayName,
    url: `${origin}/members/${p.slug}`,
    ...(p.avatarUrl ? { image: p.avatarUrl } : {}),
    ...(p.headline ? { jobTitle: p.headline } : {}),
    ...(p.bio ? { description: p.bio } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    ...(p.orpita
      ? {
          memberOf: {
            "@type": "Organization",
            name: "Orpita",
            url: origin,
          },
        }
      : {}),
  };
}
