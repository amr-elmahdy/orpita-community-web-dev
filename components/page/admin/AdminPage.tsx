"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { profilesAuth, profilesConfigured, profilesDb } from "@/lib/profiles/firebase";
import {
  adminApproveClaim,
  adminListClaims,
  adminListProfiles,
  adminListReports,
  adminRejectClaim,
  adminSetProfileStatus,
  adminSetReportStatus,
  isAdminUid,
  validateOrpitaMark,
  validateReviewNote,
  type AdminClaim,
  type AdminProfile,
  type AdminReport,
} from "@/lib/profiles/api";
import { COMMITTEE_LABEL } from "@/lib/profiles/draft";
import { COMMITTEES, LIMITS, type Committee } from "@/lib/profiles/model";
import SubNav from "../SubNav";
import Footer from "../../shared/Footer";

type Load =
  | { kind: "busy" }
  | { kind: "signed-out" }
  | { kind: "denied" }
  | { kind: "ready"; user: User };

/** One pending claim with its approve/reject form. */
function ClaimCard({
  claim,
  profile,
  adminUid,
  onDone,
}: {
  claim: AdminClaim;
  profile?: AdminProfile;
  adminUid: string;
  onDone: () => void;
}) {
  const [role, setRole] = useState(claim.role);
  const [committee, setCommittee] = useState<Committee>(claim.committee ?? "game-dev");
  const [note, setNote] = useState(claim.note ?? "");
  const [reviewNote, setReviewNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      onDone();
    } catch {
      setError("The action failed. Check the fields and try again.");
      setBusy(false);
    }
  };

  const approve = () => {
    const mark = {
      role,
      committee,
      ...(claim.seasons && claim.seasons.length ? { seasons: claim.seasons } : {}),
      ...(note.trim() ? { note } : {}),
    };
    const err = validateOrpitaMark(mark) ?? validateReviewNote(reviewNote);
    if (err) return setError(err);
    return run(() => adminApproveClaim(profilesDb(), claim.uid, mark, reviewNote, adminUid));
  };

  const reject = () => {
    const err = validateReviewNote(reviewNote);
    if (err) return setError(err);
    return run(() => adminRejectClaim(profilesDb(), claim.uid, reviewNote, adminUid));
  };

  return (
    <li className="ad-claim">
      <p className="ad-claimwho">
        <strong>{profile?.displayName ?? claim.uid}</strong>
        {profile && (
          <>
            {" "}
            <a href={`/en/members/${profile.slug}/`}>({profile.slug})</a>
          </>
        )}{" "}
        asks for: <strong>{claim.role}</strong>
        {claim.committee && <> in {COMMITTEE_LABEL[claim.committee]}</>}
        {claim.seasons && claim.seasons.length > 0 && <> · Seasons {claim.seasons.join(", ")}</>}
      </p>
      {claim.note && <p className="ad-claimnote">Their note: {claim.note}</p>}

      <div className="ad-fields">
        <label className="ac-field">
          <span>Public role</span>
          <input type="text" value={role} maxLength={LIMITS.orpitaRole.max} onChange={(e) => setRole(e.target.value)} />
        </label>
        <label className="ac-field">
          <span>Committee</span>
          <select value={committee} onChange={(e) => setCommittee(e.target.value as Committee)}>
            {COMMITTEES.map((c) => (
              <option key={c} value={c}>
                {COMMITTEE_LABEL[c]}
              </option>
            ))}
          </select>
        </label>
        <label className="ac-field">
          <span>Public note (optional)</span>
          <input type="text" value={note} maxLength={LIMITS.orpitaNote.max} onChange={(e) => setNote(e.target.value)} />
        </label>
        <label className="ac-field">
          <span>Review note (required, private)</span>
          <textarea
            rows={2}
            maxLength={LIMITS.reviewNote.max}
            placeholder="Why you approved or rejected this."
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
          />
        </label>
      </div>
      {error && (
        <p className="ac-error" role="alert">
          {error}
        </p>
      )}
      <div className="ad-actions">
        <button type="button" className="btn" disabled={busy} onClick={approve}>
          Approve
        </button>
        <button type="button" className="ad-reject" disabled={busy} onClick={reject}>
          Reject
        </button>
      </div>
    </li>
  );
}

/** The members admin page: claims, reports, profiles. Amr's uid only; the rules enforce it. */
export default function AdminPage({ locale, m }: { locale: Locale; m: Messages }) {
  const configured = profilesConfigured();
  const [load, setLoad] = useState<Load>({ kind: "busy" });
  const [claims, setClaims] = useState<AdminClaim[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [profiles, setProfiles] = useState<AdminProfile[]>([]);
  const [flash, setFlash] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const db = profilesDb();
    const [c, r, p] = await Promise.all([adminListClaims(db), adminListReports(db), adminListProfiles(db)]);
    setClaims(c);
    setReports(r);
    setProfiles(p);
  }, []);

  useEffect(() => {
    if (!configured) {
      setLoad({ kind: "denied" });
      return;
    }
    const off = onAuthStateChanged(profilesAuth(), async (u) => {
      if (!u) return setLoad({ kind: "signed-out" });
      if (!isAdminUid(u.uid)) return setLoad({ kind: "denied" });
      setLoad({ kind: "ready", user: u });
      try {
        await refresh();
      } catch {
        /* the lists stay empty; the rules are the source of truth */
      }
    });
    return off;
  }, [configured, refresh]);

  const profileByUid = useMemo(() => new Map(profiles.map((p) => [p.uid, p])), [profiles]);

  const act = async (fn: () => Promise<void>, done: string) => {
    await fn();
    setFlash(done);
    await refresh();
  };

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="admin/" />
      <main className="wrap ad-main">
        <header className="md-head">
          <p className="mono">Members</p>
          <h1>
            Profile <span className="grad">admin</span>
          </h1>
        </header>

        {load.kind === "busy" && <p className="ac-dim">One moment...</p>}
        {load.kind === "signed-out" && (
          <p className="ac-dim">
            <a href={`/${locale}/signin/`}>Sign in</a> with the admin account to review profiles.
          </p>
        )}
        {load.kind === "denied" && (
          <p className="ac-dim">This page is only for the community admin account.</p>
        )}

        {load.kind === "ready" && (
          <>
            {flash && (
              <p className="ac-note" role="status">
                {flash}
              </p>
            )}

            <section className="ac-card ad-section">
              <h2>Pending claims ({claims.length})</h2>
              {claims.length === 0 ? (
                <p className="ac-dim">No affiliation claims waiting.</p>
              ) : (
                <ul className="ad-list">
                  {claims.map((c) => (
                    <ClaimCard
                      key={c.uid}
                      claim={c}
                      profile={profileByUid.get(c.uid)}
                      adminUid={load.user.uid}
                      onDone={() => void act(async () => {}, "Claim reviewed.")}
                    />
                  ))}
                </ul>
              )}
            </section>

            <section className="ac-card ad-section">
              <h2>Open reports ({reports.length})</h2>
              {reports.length === 0 ? (
                <p className="ac-dim">No open reports.</p>
              ) : (
                <ul className="ad-list">
                  {reports.map((r) => {
                    const target = profileByUid.get(r.targetUid);
                    return (
                      <li key={r.id} className="ad-report">
                        <p>
                          <strong>{r.kind}</strong> on{" "}
                          {target ? (
                            <a href={`/${locale}/members/${target.slug}/`}>{target.displayName}</a>
                          ) : (
                            r.targetUid
                          )}
                        </p>
                        <p className="ad-claimnote">{r.details}</p>
                        <div className="ad-actions">
                          <button
                            type="button"
                            className="btn"
                            onClick={() => void act(() => adminSetReportStatus(profilesDb(), r.id, "resolved"), "Report resolved.")}
                          >
                            Resolve
                          </button>
                          <button
                            type="button"
                            className="ad-reject"
                            onClick={() => void act(() => adminSetReportStatus(profilesDb(), r.id, "dismissed"), "Report dismissed.")}
                          >
                            Dismiss
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section className="ac-card ad-section">
              <h2>Profiles ({profiles.length})</h2>
              <ul className="ad-list">
                {profiles.map((p) => (
                  <li key={p.uid} className="ad-profile">
                    <span>
                      <a href={`/${locale}/members/${p.slug}/`}>{p.displayName}</a>
                      {p.status === "suspended" && <em className="ad-hidden-tag"> hidden</em>}
                      {p.orpita && <em className="ad-verified-tag"> verified</em>}
                    </span>
                    <button
                      type="button"
                      className="ac-textbtn"
                      onClick={() =>
                        void act(
                          () => adminSetProfileStatus(profilesDb(), p.uid, p.status === "suspended" ? "active" : "suspended"),
                          p.status === "suspended" ? "Profile is visible again." : "Profile hidden.",
                        )
                      }
                    >
                      {p.status === "suspended" ? "Restore" : "Hide"}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </>
        )}
      </main>
      <Footer m={m} />
    </>
  );
}
