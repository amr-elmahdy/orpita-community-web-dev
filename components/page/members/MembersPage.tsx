"use client";

import { useEffect, useMemo, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { profilesConfigured, profilesDb } from "@/lib/profiles/firebase";
import { listActiveProfiles, type DirectoryProfile } from "@/lib/profiles/api";
import type { StaticProfile } from "@/lib/profiles/static-data";
import { SPEC_LABEL } from "@/lib/profiles/draft";
import { SPECIALIZATIONS, type Specialization } from "@/lib/profiles/model";
import SubNav from "../SubNav";
import Footer from "../../shared/Footer";
import { VerifiedBadge } from "./VerifiedBadge";

export type DirectoryEntry = Pick<
  StaticProfile,
  "uid" | "displayName" | "slug" | "headline" | "specializations" | "avatarUrl" | "orpita"
>;

function toEntry(p: StaticProfile | DirectoryProfile): DirectoryEntry {
  return {
    uid: p.uid,
    displayName: p.displayName,
    slug: p.slug,
    headline: p.headline,
    specializations: p.specializations as string[],
    avatarUrl: p.avatarUrl,
    orpita: p.orpita as DirectoryEntry["orpita"],
  };
}

function Avatar({ name, url }: { name: string; url?: string }) {
  const [broken, setBroken] = useState(false);
  if (!url || broken) {
    return (
      <span className="md-avatar md-avatar-fallback" aria-hidden="true">
        {name.trim().charAt(0).toUpperCase() || "?"}
      </span>
    );
  }
  return (
    <img
      className="md-avatar"
      src={url}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
}

/** The public member directory: search, filter by specialization, browse the cards. */
export default function MembersPage({
  locale,
  m,
  initial,
}: {
  locale: Locale;
  m: Messages;
  initial: DirectoryEntry[];
}) {
  const configured = profilesConfigured();
  const [profiles, setProfiles] = useState<DirectoryEntry[]>(initial);
  const [search, setSearch] = useState("");
  const [spec, setSpec] = useState<Specialization | "all">("all");

  // Fresh data on mount: the prerendered list can be one rebuild behind.
  useEffect(() => {
    if (!configured) return;
    let live = true;
    listActiveProfiles(profilesDb())
      .then((rows) => {
        if (live) setProfiles(rows.map(toEntry));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [configured]);

  const visible = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return profiles.filter((p) => {
      if (spec !== "all" && !(p.specializations as string[]).includes(spec)) return false;
      if (!needle) return true;
      const hay = `${p.displayName} ${p.headline ?? ""}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [profiles, search, spec]);

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="members/" />
      <main className="wrap md-main">
        <header className="md-head">
          <p className="mono">Community</p>
          <h1>
            Members of <span className="grad">Orpita Community</span>
          </h1>
          <p className="md-lead">
            The developers, artists, designers and makers behind the community&apos;s games.
          </p>
        </header>

        {!configured ? (
          <div className="ac-note" role="status">
            Member profiles are in private testing. The directory opens here when testing starts.
          </div>
        ) : (
          <>
            <div className="md-controls">
              <label className="md-search">
                <span className="md-visually-hidden">Search members</span>
                <input
                  type="search"
                  placeholder="Search by name or headline"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <div className="md-chips" role="group" aria-label="Filter by specialization">
                <button
                  type="button"
                  className={`md-chip${spec === "all" ? " md-chip-on" : ""}`}
                  onClick={() => setSpec("all")}
                >
                  All
                </button>
                {SPECIALIZATIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`md-chip${spec === s ? " md-chip-on" : ""}`}
                    onClick={() => setSpec(spec === s ? "all" : s)}
                  >
                    {SPEC_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>

            {visible.length === 0 ? (
              <p className="md-empty">
                {profiles.length === 0
                  ? "No member profiles yet. The first ones are on their way."
                  : "Nobody matches that. Try another search or filter."}
              </p>
            ) : (
              <ul className="md-grid">
                {visible.map((p) => (
                  <li key={p.uid}>
                    <a className="md-card" href={`/${locale}/members/${p.slug}/`}>
                      <Avatar name={p.displayName} url={p.avatarUrl} />
                      <span className="md-cardbody">
                        <span className="md-name">
                          {p.displayName}
                          {p.orpita && <VerifiedBadge />}
                        </span>
                        {p.headline && <span className="md-headline">{p.headline}</span>}
                        <span className="md-specs">
                          {(p.specializations as string[]).slice(0, 4).map((s) => (
                            <span key={s} className="md-spec">
                              {SPEC_LABEL[s as Specialization] ?? s}
                            </span>
                          ))}
                        </span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </main>
      <Footer m={m} />
    </>
  );
}
