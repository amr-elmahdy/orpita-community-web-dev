"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { profilesAuth, profilesConfigured, profilesDb } from "@/lib/profiles/firebase";
import { getProfileBySlug, listWorks, type DirectoryProfile } from "@/lib/profiles/api";
import { submitReport } from "@/lib/profiles/admin";
import { REPORT_KINDS, REPORT_KIND_LABEL, validateReport } from "@/lib/profiles/draft";
import type { PublicProfile, PublicWork } from "@/lib/profiles/server";
import type { ReportKind } from "@/lib/profiles/model";
import { COMMITTEE_LABEL, LINK_LABEL, SPEC_LABEL } from "@/lib/profiles/draft";
import { LINK_KEYS, type Committee, type LinkKey, type Specialization } from "@/lib/profiles/model";
import SubNav from "../SubNav";
import Footer from "../../shared/Footer";
import { VerifiedBadge } from "./VerifiedBadge";
import WorksGallery from "./WorksGallery";

/** Brand marks from Simple Icons (CC0). See public/licenses. */
const LINK_ICON: Record<LinkKey, string> = {
  linkedin:
    "M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9h4v12H3zM9 9h3.8v1.7h.05a4.2 4.2 0 0 1 3.75-2.06c4 0 4.75 2.63 4.75 6.05V21h-4v-5.4c0-1.29-.02-2.95-1.8-2.95-1.8 0-2.08 1.4-2.08 2.85V21H9z",
  github:
    "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
  itch: "M3.13 1.338C2.08 1.96.02 4.328 0 4.95v1.03c0 1.303 1.22 2.45 2.325 2.45 1.33 0 2.436-1.102 2.436-2.41 0 1.308 1.07 2.41 2.4 2.41 1.328 0 2.362-1.102 2.362-2.41 0 1.308 1.137 2.41 2.466 2.41h.024c1.33 0 2.466-1.102 2.466-2.41 0 1.308 1.034 2.41 2.363 2.41 1.33 0 2.4-1.102 2.4-2.41 0 1.308 1.106 2.41 2.435 2.41C22.78 8.43 24 7.282 24 5.98V4.95c-.02-.62-2.082-2.99-3.13-3.612-3.253-.114-5.508-.134-8.87-.133-3.362 0-7.945.053-8.87.133zm6.376 6.477a2.74 2.74 0 0 1-.468.602c-.5.49-1.19.795-1.947.795a2.786 2.786 0 0 1-1.95-.795c-.182-.178-.32-.37-.446-.59-.127.222-.303.412-.486.59a2.788 2.788 0 0 1-1.95.795c-.092 0-.187-.025-.264-.052-.107 1.113-.152 2.176-.168 2.95v.005l-.006 1.167c.02 2.334-.23 7.564 1.03 8.85 1.952.454 5.545.662 9.15.663 3.605 0 7.198-.21 9.15-.664 1.26-1.284 1.01-6.514 1.03-8.848l-.006-1.167v-.004c-.016-.775-.06-1.838-.168-2.95-.077.026-.172.052-.263.052a2.788 2.788 0 0 1-1.95-.795c-.184-.178-.36-.368-.486-.59-.127.22-.265.412-.447.59a2.788 2.788 0 0 1-1.95.794c-.76 0-1.446-.303-1.948-.793a2.74 2.74 0 0 1-.468-.602 2.738 2.738 0 0 1-.463.602 2.787 2.787 0 0 1-1.95-.794h-.16a2.787 2.787 0 0 1-1.95-.793 2.738 2.738 0 0 1-.464-.602zm-2.004 2.59v.002c.795.002 1.5 0 2.373.953.687-.072 1.406-.108 2.125-.107.72 0 1.438.035 2.125.107.873-.953 1.578-.95 2.372-.953.376 0 1.876 0 2.92 2.934l1.123 4.028c.832 2.995-.266 3.068-1.636 3.07-2.03-.075-3.156-1.55-3.156-3.025-1.124.184-2.436.276-3.748.277-1.312 0-2.624-.093-3.748-.277 0 1.475-1.125 2.95-3.156 3.026-1.37-.004-2.468-.077-1.636-3.072l1.122-4.027c1.045-2.934 2.545-2.934 2.92-2.934zM12 12.714c-.002.002-2.14 1.964-2.523 2.662l1.4-.056v1.22c0 .056.56.033 1.123.007.562.026 1.124.05 1.124-.008v-1.22l1.4.055C14.138 14.677 12 12.713 12 12.713z",
  x: "M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z",
  youtube:
    "M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z",
  portfolio: "",
};

function LinkIcon({ k }: { k: LinkKey }) {
  if (k === "portfolio") {
    return (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
        <path d="M2 12h20" />
      </svg>
    );
  }
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
      <path d={LINK_ICON[k]} />
    </svg>
  );
}

type View = Pick<
  PublicProfile,
  "uid" | "displayName" | "slug" | "headline" | "specializations" | "bio" | "avatarUrl" | "links" | "orpita" | "works"
>;

type ReportState =
  | { kind: "closed" }
  | { kind: "open" }
  | { kind: "busy" }
  | { kind: "done" }
  | { kind: "error"; message: string };

/** One member's public profile page. */
export default function MemberProfilePage({
  locale,
  m,
  initial,
}: {
  locale: Locale;
  m: Messages;
  initial: View;
}) {
  const configured = profilesConfigured();
  const [profile, setProfile] = useState<View>(initial);
  const [works, setWorks] = useState<PublicWork[]>(initial.works ?? []);
  const [user, setUser] = useState<User | null>(null);
  const [report, setReport] = useState<ReportState>({ kind: "closed" });
  const [reportKind, setReportKind] = useState<ReportKind>("profile");
  const [reportDetails, setReportDetails] = useState("");

  // Refetch on mount so edits made after the last rebuild show up.
  useEffect(() => {
    if (!configured) return;
    let live = true;
    const db = profilesDb();
    getProfileBySlug(db, initial.slug)
      .then((fresh: DirectoryProfile | null) => {
        if (live && fresh) setProfile(fresh);
      })
      .catch(() => {});
    listWorks(db, initial.uid)
      .then((rows) => {
        if (live) setWorks(rows);
      })
      .catch(() => {});
    const off = onAuthStateChanged(profilesAuth(), (u) => setUser(u));
    return () => {
      live = false;
      off();
    };
  }, [configured, initial.slug]);

  const sendReport = async () => {
    if (!user) return;
    const err = validateReport(reportKind, reportDetails);
    if (err) {
      setReport({ kind: "error", message: err });
      return;
    }
    setReport({ kind: "busy" });
    try {
      await submitReport(profilesDb(), user.uid, profile.uid, reportKind, reportDetails);
      setReport({ kind: "done" });
    } catch {
      setReport({
        kind: "error",
        message: "Could not send the report. You may have already reported this profile.",
      });
    }
  };

  const links = LINK_KEYS.filter((k) => profile.links?.[k]);

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path={`members/${profile.slug}/`} />
      <main className="wrap mp-main">
        <p className="mp-back">
          <a href={`/${locale}/members/`}>All members</a>
        </p>

        <section className="ac-card mp-card">
          <header className="mp-head">
            {profile.avatarUrl ? (
              <img
                className="mp-avatar"
                src={profile.avatarUrl}
                alt={`${profile.displayName}'s avatar`}
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="mp-avatar mp-avatar-fallback" aria-hidden="true">
                {profile.displayName.trim().charAt(0).toUpperCase() || "?"}
              </span>
            )}
            <div className="mp-id">
              <h1>
                {profile.displayName}
                {profile.orpita && <VerifiedBadge />}
              </h1>
              {profile.headline && <p className="mp-headline">{profile.headline}</p>}
              <p className="mp-specs">
                {(profile.specializations as string[]).map((s) => (
                  <span key={s} className="md-spec">
                    {SPEC_LABEL[s as Specialization] ?? s}
                  </span>
                ))}
              </p>
            </div>
          </header>

          {profile.orpita && (
            <p className="mp-orpita">
              <strong>Orpita {profile.orpita.role}</strong>
              {" · "}
              {COMMITTEE_LABEL[profile.orpita.committee as Committee] ?? profile.orpita.committee}
              {profile.orpita.seasons && profile.orpita.seasons.length > 0 && (
                <>
                  {" · "}
                  {profile.orpita.seasons.length === 1
                    ? `Season ${profile.orpita.seasons[0]}`
                    : `Seasons ${profile.orpita.seasons.join(", ")}`}
                </>
              )}
              {profile.orpita.note && <span className="mp-orpita-note"> {profile.orpita.note}</span>}
            </p>
          )}

          {profile.bio && <p className="mp-bio">{profile.bio}</p>}

          <WorksGallery works={works} />

          {links.length > 0 && (
            <ul className="mp-links">
              {links.map((k) => (
                <li key={k}>
                  <a className="mp-link" href={profile.links![k]} target="_blank" rel="noopener">
                    <LinkIcon k={k} />
                    {LINK_LABEL[k]}
                  </a>
                </li>
              ))}
            </ul>
          )}

          <footer className="mp-report">
            {report.kind === "closed" && (
              <button type="button" className="ac-textbtn" onClick={() => setReport({ kind: "open" })}>
                Report this profile
              </button>
            )}
            {(report.kind === "open" || report.kind === "error" || report.kind === "busy") &&
              (!user ? (
                <p className="ac-dim">
                  <a href={`/${locale}/signin/`}>Sign in</a> to report a profile.
                </p>
              ) : (
                <div className="mp-report-form">
                  <label className="ac-field">
                    <span>What is wrong?</span>
                    <select value={reportKind} onChange={(e) => setReportKind(e.target.value as ReportKind)}>
                      {REPORT_KINDS.map((k) => (
                        <option key={k} value={k}>
                          {REPORT_KIND_LABEL[k]}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="ac-field">
                    <span>Details</span>
                    <textarea
                      rows={3}
                      maxLength={500}
                      placeholder="Tell us what to look at."
                      value={reportDetails}
                      onChange={(e) => setReportDetails(e.target.value)}
                    />
                  </label>
                  {report.kind === "error" && (
                    <p className="ac-error" role="alert">
                      {report.message}
                    </p>
                  )}
                  <div className="mp-report-actions">
                    <button
                      type="button"
                      className="btn"
                      disabled={report.kind === "busy"}
                      onClick={sendReport}
                    >
                      {report.kind === "busy" ? "Sending..." : "Send report"}
                    </button>
                    <button type="button" className="ac-textbtn" onClick={() => setReport({ kind: "closed" })}>
                      Cancel
                    </button>
                  </div>
                </div>
              ))}
            {report.kind === "done" && (
              <p className="ac-note" role="status">
                Report sent. The community team will look at it.
              </p>
            )}
          </footer>
        </section>
      </main>
      <Footer m={m} />
    </>
  );
}
