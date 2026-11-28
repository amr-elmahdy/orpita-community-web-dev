"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut, type User } from "firebase/auth";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { profilesAuth, profilesConfigured, profilesDb } from "@/lib/profiles/firebase";
import {
  createProfile,
  emailOk,
  loadClaim,
  loadContactEmail,
  loadProfile,
  saveContactEmail,
  slugAvailable,
  suggestSlug,
  submitClaim,
  updateProfile,
  validateClaim,
  validateDraft,
  withdrawClaim,
  listWorks,
  saveWorks,
} from "@/lib/profiles/api";
import {
  CLAIM_SEASON_OPTIONS,
  COMMITTEE_LABEL,
  LINK_HINT,
  LINK_LABEL,
  SPEC_LABEL,
  draftFromProfile,
  emptyDraft,
  validateWork,
  type ClaimDraft,
  type ProfileDraft,
  type WorkDraft,
} from "@/lib/profiles/draft";
import { WorksEditor } from "./WorksEditor";
import {
  COMMITTEES,
  LIMITS,
  LINK_KEYS,
  SPECIALIZATIONS,
  type Committee,
  type OrpitaMark,
  type Specialization,
} from "@/lib/profiles/model";
import type { ClaimView } from "@/lib/profiles/api";
import SubNav from "../SubNav";
import Footer from "../../shared/Footer";
import Arrow from "../../shared/Arrow";

const ROLE_SUGGESTIONS = ["Member", "Lead", "Vice Head", "Head"];

type Load =
  | { kind: "busy" }
  | { kind: "signed-out" }
  | { kind: "ready"; user: User; hasProfile: boolean };

/** Debounced slug availability against the slugs/ collection. */
function useSlugCheck(uid: string | null, slug: string, enabled: boolean) {
  const [state, setState] = useState<"idle" | "checking" | "free" | "taken" | "invalid">("idle");
  useEffect(() => {
    if (!enabled || !uid) {
      setState("idle");
      return;
    }
    if (!slug) {
      setState("idle");
      return;
    }
    if (!/^[a-z0-9](-?[a-z0-9]){2,39}$/.test(slug)) {
      setState("invalid");
      return;
    }
    setState("checking");
    const t = window.setTimeout(() => {
      slugAvailable(profilesDb(), slug, uid)
        .then((ok) => setState(ok ? "free" : "taken"))
        .catch(() => setState("idle"));
    }, 400);
    return () => window.clearTimeout(t);
  }, [uid, slug, enabled]);
  return state;
}

/** Try decoding the avatar link as an image before it is allowed into the profile. */
function useAvatarCheck(url: string) {
  const [state, setState] = useState<"idle" | "checking" | "ok" | "bad">("idle");
  useEffect(() => {
    if (!url.trim()) {
      setState("idle");
      return;
    }
    setState("checking");
    const img = new Image();
    img.onload = () => setState(img.naturalWidth > 0 ? "ok" : "bad");
    img.onerror = () => setState("bad");
    img.src = url.trim();
    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [url]);
  return state;
}

export default function EditProfilePage({ locale, m }: { locale: Locale; m: Messages }) {
  const configured = profilesConfigured();
  const [load, setLoad] = useState<Load>({ kind: "busy" });

  useEffect(() => {
    if (!configured) return;
    const off = onAuthStateChanged(profilesAuth(), async (user) => {
      if (!user) {
        setLoad({ kind: "signed-out" });
        window.location.replace(`/${locale}/signin/`);
        return;
      }
      const db = profilesDb();
      const [profile, claim, contact, loadedWorks] = await Promise.all([
        loadProfile(db, user.uid),
        loadClaim(db, user.uid),
        loadContactEmail(db, user.uid),
        listWorks(db, user.uid).catch(() => []),
      ]);
      setWorks(
        loadedWorks.map((w) => ({
          id: w.id,
          title: w.title,
          description: w.description ?? "",
          link: w.link,
          imageUrl: w.imageUrl ?? "",
        })),
      );
      setWorksOriginalIds(new Set(loadedWorks.map((w) => w.id)));
      setDraft(profile ? draftFromProfile(profile) : emptyDraft());
      setSlugFixed(Boolean(profile));
      setClaim(profile || claim ? claim : null);
      setAffiliation(profile?.orpita ?? null);
      setContactEmail(contact || user.email || "");
      setLoad({ kind: "ready", user, hasProfile: Boolean(profile) });
    });
    return off;
  }, [configured, locale]);

  const [draft, setDraft] = useState<ProfileDraft>(emptyDraft());
  const [slugFixed, setSlugFixed] = useState(false);
  const [slugTouched, setSlugTouched] = useState(false);
  const [claim, setClaim] = useState<ClaimView | null>(null);
  const [affiliation, setAffiliation] = useState<OrpitaMark | null>(null);
  const [contactEmail, setContactEmail] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState(0);
  const [justCreated, setJustCreated] = useState(false);
  const [error, setError] = useState("");
  const [claimDraft, setClaimDraft] = useState<ClaimDraft>({ role: "", committee: "", seasons: [], note: "" });
  const [claimOpen, setClaimOpen] = useState(false);
  const [claimBusy, setClaimBusy] = useState(false);
  const [claimMsg, setClaimMsg] = useState("");
  const [works, setWorks] = useState<WorkDraft[]>([]);
  const [worksOriginalIds, setWorksOriginalIds] = useState<Set<string>>(new Set());
  const [worksSaving, setWorksSaving] = useState(false);
  const [worksError, setWorksError] = useState("");
  const [worksSavedAt, setWorksSavedAt] = useState(0);

  const user = load.kind === "ready" ? load.user : null;
  const isCreate = load.kind === "ready" && !load.hasProfile;
  const slugState = useSlugCheck(user?.uid ?? null, draft.slug, isCreate);
  const avatarState = useAvatarCheck(draft.avatarUrl);

  const set = useCallback(<K extends keyof ProfileDraft>(k: K, v: ProfileDraft[K]) => {
    setDraft((d) => ({ ...d, [k]: v }));
    setSavedAt(0);
  }, []);

  const toggleSpec = (s: Specialization) =>
    setDraft((d) => {
      const has = d.specializations.includes(s);
      if (has) return { ...d, specializations: d.specializations.filter((x) => x !== s) };
      if (d.specializations.length >= LIMITS.maxSpecializations) return d;
      return { ...d, specializations: [...d.specializations, s] };
    });

  const nameChanged = (v: string) => {
    setDraft((d) => ({
      ...d,
      displayName: v,
      slug: !slugFixed && !slugTouched ? suggestSlug(v) : d.slug,
    }));
    setSavedAt(0);
  };

  /** Real-image decode check: every work image link must load as an image before saving. */
  const imageDecodes = (url: string) =>
    new Promise<boolean>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(true);
      img.onerror = () => resolve(false);
      img.src = url;
    });

  const saveAllWorks = async () => {
    if (!user) return;
    for (const w of works) {
      const msg = validateWork(w);
      if (msg) {
        setWorksError(msg);
        return;
      }
    }
    setWorksSaving(true);
    setWorksError("");
    try {
      const checks = await Promise.all(works.map((w) => (w.imageUrl.trim() ? imageDecodes(w.imageUrl.trim()) : true)));
      if (checks.some((ok) => !ok)) {
        setWorksError("One of the image links does not load as an image. Check it points at a real image file.");
        setWorksSaving(false);
        return;
      }
      const db = profilesDb();
      await saveWorks(db, user.uid, works, worksOriginalIds);
      const fresh = await listWorks(db, user.uid);
      setWorks(
        fresh.map((w) => ({ id: w.id, title: w.title, description: w.description ?? "", link: w.link, imageUrl: w.imageUrl ?? "" })),
      );
      setWorksOriginalIds(new Set(fresh.map((w) => w.id)));
      setWorksSavedAt(Date.now());
    } catch {
      setWorksError(
        "Could not save the works. If you have edited a lot today, the daily edit limit may be reached; try again tomorrow.",
      );
    }
    setWorksSaving(false);
  };

  const save = async () => {
    if (!user) return;
    const msg = validateDraft(draft, isCreate);
    if (msg) {
      setError(msg);
      return;
    }
    if (avatarState === "bad") {
      setError("We could not load that photo link as an image. Check it points at a real image file.");
      return;
    }
    if (contactEmail.trim() && !emailOk(contactEmail.trim())) {
      setError("That contact email does not look right.");
      return;
    }
    if (isCreate && slugState === "taken") {
      setError("That profile URL is taken. Try another one.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const db = profilesDb();
      if (isCreate) {
        const free = await slugAvailable(db, draft.slug, user.uid);
        if (!free) {
          setError("That profile URL is taken. Try another one.");
          setSaving(false);
          return;
        }
        await createProfile(db, user.uid, draft);
        setSlugFixed(true);
        setJustCreated(true);
        setLoad({ kind: "ready", user, hasProfile: true });
      } else {
        await updateProfile(db, user.uid, draft);
        setJustCreated(false);
      }
      await saveContactEmail(db, user.uid, contactEmail.trim());
      setSavedAt(Date.now());
    } catch (e) {
      const code = (e as { code?: string })?.code ?? "";
      setError(
        code === "permission-denied"
          ? isCreate
            ? "That profile URL is taken. Try another one."
            : "The site rejected that change. Check the fields and try again."
          : "Could not save. Check your connection and try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  const sendClaim = async () => {
    if (!user) return;
    const msg = validateClaim(claimDraft);
    if (msg) {
      setClaimMsg(msg);
      return;
    }
    setClaimBusy(true);
    setClaimMsg("");
    try {
      const db = profilesDb();
      // A rejected claim must be withdrawn before a fresh one can be created.
      if (claim?.status === "rejected") await withdrawClaim(db, user.uid);
      await submitClaim(db, user.uid, claimDraft, !claim || claim.status === "rejected");
      setClaim({
        role: claimDraft.role.trim(),
        ...(claimDraft.committee ? { committee: claimDraft.committee } : {}),
        seasons: claimDraft.seasons,
        ...(claimDraft.note.trim() ? { note: claimDraft.note.trim() } : {}),
        status: "pending",
      } as ClaimView);
      setClaimOpen(false);
    } catch {
      setClaimMsg("Could not send the claim. Check your connection and try again.");
    } finally {
      setClaimBusy(false);
    }
  };

  const pullClaim = async () => {
    if (!user) return;
    setClaimBusy(true);
    try {
      await withdrawClaim(profilesDb(), user.uid);
      setClaim(null);
      setClaimOpen(true);
    } catch {
      setClaimMsg("Could not withdraw the claim. Try again.");
    } finally {
      setClaimBusy(false);
    }
  };

  const out = async () => {
    await signOut(profilesAuth());
    window.location.replace(`/${locale}/signin/`);
  };

  const profileUrl = useMemo(
    () => `orpita-community.web.app/${locale}/members/${draft.slug || "..."}`,
    [locale, draft.slug],
  );

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="profile/edit/" />
      <main className="wrap ac-main">
        <header className="ac-head">
          <p className="mono">Members</p>
          <h1>
            Your <span className="grad">member profile</span>
          </h1>
          <p className="ac-lead">
            This is how you appear in the Orpita Community members directory: what you make, what you
            are into, and where people find your work.
          </p>
          {load.kind === "ready" && (
            <p className="ac-account">
              Signed in as <strong>{user?.email ?? user?.uid.slice(0, 8)}</strong>
              <button type="button" className="ac-textbtn" onClick={out}>
                Sign out
              </button>
            </p>
          )}
        </header>

        {!configured && (
          <div className="ac-note" role="status">
            Member profiles are in private testing. This page comes alive when testing starts.
          </div>
        )}
        {configured && load.kind === "busy" && <p className="ac-dim">Loading your profile...</p>}

        {configured && load.kind === "ready" && (
          <>
            {load.hasProfile && (
              <p className="ac-publine">
                Your profile lives at <span className="mono ac-url">{profileUrl}</span> after the next
                site publish.
              </p>
            )}

            {/* ---------- the basics ---------- */}
            <section className="ac-card">
              <h2>The basics</h2>
              <label className="ac-field">
                <span>Your name</span>
                <input
                  type="text"
                  value={draft.displayName}
                  maxLength={LIMITS.displayName.max}
                  placeholder="The name people know you by"
                  onChange={(e) => nameChanged(e.target.value)}
                />
              </label>

              <div className="ac-field">
                <span>Profile URL</span>
                {slugFixed ? (
                  <p className="ac-fixed">
                    <span className="mono ac-url">{profileUrl}</span> - permanent, it cannot change.
                  </p>
                ) : (
                  <>
                    <div className="ac-slug">
                      <span dir="ltr">/members/</span>
                      <input
                        type="text"
                        dir="ltr"
                        value={draft.slug}
                        maxLength={40}
                        placeholder="your-name"
                        onChange={(e) => {
                          setSlugTouched(true);
                          set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                        }}
                      />
                    </div>
                    <small className={`ac-slugstate ${slugState}`}>
                      {slugState === "checking" && "Checking..."}
                      {slugState === "free" && "Available"}
                      {slugState === "taken" && "Taken, try another"}
                      {slugState === "invalid" && "3-40 letters, numbers and single dashes"}
                      {slugState === "idle" && "This becomes your permanent page address."}
                    </small>
                  </>
                )}
              </div>

              <div className="ac-field">
                <span>
                  What do you do? <em>(pick 1-{LIMITS.maxSpecializations})</em>
                </span>
                <div className="ac-chips" role="group" aria-label="Specializations">
                  {SPECIALIZATIONS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`ac-chip ${draft.specializations.includes(s) ? "on" : ""}`}
                      aria-pressed={draft.specializations.includes(s)}
                      onClick={() => toggleSpec(s)}
                    >
                      {SPEC_LABEL[s]}
                    </button>
                  ))}
                </div>
              </div>

              <label className="ac-field">
                <span>
                  Headline <em>(optional)</em>
                </span>
                <input
                  type="text"
                  value={draft.headline}
                  maxLength={LIMITS.headline.max}
                  placeholder="One line about you, e.g. Pixel artist who loves horror jams"
                  onChange={(e) => set("headline", e.target.value)}
                />
                <small>
                  {draft.headline.length}/{LIMITS.headline.max}
                </small>
              </label>

              <label className="ac-field">
                <span>
                  Bio <em>(optional)</em>
                </span>
                <textarea
                  rows={4}
                  value={draft.bio}
                  maxLength={LIMITS.bio.max}
                  placeholder="A few lines about what you make and what you are looking for."
                  onChange={(e) => set("bio", e.target.value)}
                />
                <small>
                  {draft.bio.length}/{LIMITS.bio.max}
                </small>
              </label>
            </section>

            {/* ---------- photo ---------- */}
            <section className="ac-card">
              <h2>Your photo</h2>
              <p className="ac-dim">
                A link to an image, not an upload: imgur, postimages, GitHub or itch. We check it is a
                real image before it saves.
              </p>
              <div className="ac-avatarrow">
                <div className={`ac-avatar ${avatarState}`}>
                  {avatarState === "ok" ? (
                    // The safety model renders avatars as plain images only, never embeds.
                    <img src={draft.avatarUrl.trim()} alt="Your profile photo preview" />
                  ) : (
                    <span aria-hidden="true">
                      {(draft.displayName.trim()[0] ?? "?").toUpperCase()}
                    </span>
                  )}
                </div>
                <label className="ac-field ac-grow">
                  <span>Image link</span>
                  <input
                    type="url"
                    dir="ltr"
                    inputMode="url"
                    value={draft.avatarUrl}
                    maxLength={LIMITS.imageUrlMax}
                    placeholder="https://i.imgur.com/....png"
                    onChange={(e) => set("avatarUrl", e.target.value)}
                  />
                  <small className={avatarState === "bad" ? "ac-bad" : ""}>
                    {avatarState === "checking" && "Checking the image..."}
                    {avatarState === "bad" && "This link did not load as an image."}
                    {(avatarState === "ok" || avatarState === "idle") && "Must start with https://"}
                  </small>
                </label>
              </div>
            </section>

            {/* ---------- links ---------- */}
            <section className="ac-card">
              <h2>Links</h2>
              <p className="ac-dim">
                Where people find your work. A link you add shows on your profile; leave one empty and
                it stays off.
              </p>
              {LINK_KEYS.map((k) => (
                <label className="ac-field" key={k}>
                  <span>{LINK_LABEL[k]}</span>
                  <input
                    type="url"
                    dir="ltr"
                    inputMode="url"
                    value={draft.links[k] ?? ""}
                    maxLength={LIMITS.urlMax}
                    placeholder={LINK_HINT[k]}
                    onChange={(e) =>
                      setDraft((d) => {
                        const links = { ...d.links };
                        const v = e.target.value.trim();
                        if (v) links[k] = v;
                        else delete links[k];
                        return { ...d, links };
                      })
                    }
                  />
                </label>
              ))}
              <label className="ac-field">
                <span>
                  Contact email <em>(private)</em>
                </span>
                <input
                  type="email"
                  dir="ltr"
                  inputMode="email"
                  value={contactEmail}
                  placeholder="you@example.com"
                  onChange={(e) => {
                    setContactEmail(e.target.value);
                    setSavedAt(0);
                  }}
                />
                <small>Only the Orpita team sees this. It never shows on your public page.</small>
              </label>
            </section>

            {/* ---------- orpita affiliation ---------- */}
            <section className="ac-card">
              <h2>Are you part of Orpita?</h2>
              <p className="ac-dim">
                Anyone can have a profile. Saying you are an Orpita member, lead or head is different:
                the Orpita team reviews every claim before anything shows on your page.
              </p>

              {affiliation && (
                <div className="ac-affil ok" role="status">
                  <strong>Verified Orpita affiliation</strong>
                  <span>
                    {affiliation.role}
                    {affiliation.committee ? ` - ${COMMITTEE_LABEL[affiliation.committee]}` : ""}
                    {affiliation.seasons?.length ? ` - ${affiliation.seasons.map((s) => `S${s}`).join(", ")}` : ""}
                  </span>
                </div>
              )}

              {!affiliation && claim?.status === "pending" && !claimOpen && (
                <div className="ac-affil wait" role="status">
                  <strong>Claim pending review</strong>
                  <span>
                    {claim.role}
                    {claim.committee ? ` - ${COMMITTEE_LABEL[claim.committee]}` : ""}
                    {claim.seasons?.length ? ` - ${claim.seasons.map((s) => `Season ${s}`).join(", ")}` : ""}
                  </span>
                  <span className="ac-dim">
                    The Orpita team will approve or reject this. Nothing shows on your page yet.
                  </span>
                  <button type="button" className="ac-textbtn" disabled={claimBusy} onClick={pullClaim}>
                    Withdraw and edit
                  </button>
                </div>
              )}

              {!affiliation && claim?.status === "rejected" && !claimOpen && (
                <div className="ac-affil no" role="status">
                  <strong>Claim not approved</strong>
                  <span>
                    {claim.role}
                    {claim.committee ? ` - ${COMMITTEE_LABEL[claim.committee]}` : ""}
                  </span>
                  {claim.reviewNote && <span className="ac-dim">Note from the team: {claim.reviewNote}</span>}
                  <button
                    type="button"
                    className="ac-textbtn"
                    onClick={() => {
                      setClaimDraft({
                        role: claim.role,
                        committee: claim.committee ?? "",
                        seasons: claim.seasons ?? [],
                        note: "",
                      });
                      setClaimOpen(true);
                    }}
                  >
                    Edit and submit again
                  </button>
                </div>
              )}

              {!affiliation && (!claim || claimOpen) && (
                <>
                  {!claimOpen && (
                    <button type="button" className="btn s sm" onClick={() => setClaimOpen(true)}>
                      Claim an Orpita role
                      <Arrow />
                    </button>
                  )}
                  {claimOpen && (
                    <div className="ac-claimform">
                      <div className="ac-field">
                        <span>Your role in Orpita</span>
                        <div className="ac-chips" role="group" aria-label="Role suggestions">
                          {ROLE_SUGGESTIONS.map((r) => (
                            <button
                              key={r}
                              type="button"
                              className={`ac-chip ${claimDraft.role === r ? "on" : ""}`}
                              aria-pressed={claimDraft.role === r}
                              onClick={() => setClaimDraft((c) => ({ ...c, role: r }))}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                        <input
                          type="text"
                          value={claimDraft.role}
                          maxLength={LIMITS.claimRole.max}
                          placeholder="Or write it yourself, e.g. Game Dev Member"
                          onChange={(e) => setClaimDraft((c) => ({ ...c, role: e.target.value }))}
                        />
                      </div>
                      <div className="ac-field">
                        <span>
                          Committee <em>(optional)</em>
                        </span>
                        <div className="ac-chips" role="group" aria-label="Committee">
                          {COMMITTEES.map((c) => (
                            <button
                              key={c}
                              type="button"
                              className={`ac-chip ${claimDraft.committee === c ? "on" : ""}`}
                              aria-pressed={claimDraft.committee === c}
                              onClick={() =>
                                setClaimDraft((d) => ({
                                  ...d,
                                  committee: d.committee === c ? "" : (c as Committee),
                                }))
                              }
                            >
                              {COMMITTEE_LABEL[c]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="ac-field">
                        <span>
                          Seasons <em>(optional)</em>
                        </span>
                        <div className="ac-chips" role="group" aria-label="Seasons">
                          {CLAIM_SEASON_OPTIONS.map((s) => (
                            <button
                              key={s}
                              type="button"
                              className={`ac-chip ${claimDraft.seasons.includes(s) ? "on" : ""}`}
                              aria-pressed={claimDraft.seasons.includes(s)}
                              onClick={() =>
                                setClaimDraft((d) => ({
                                  ...d,
                                  seasons: d.seasons.includes(s)
                                    ? d.seasons.filter((x) => x !== s)
                                    : [...d.seasons, s].sort(),
                                }))
                              }
                            >
                              Season {s}
                            </button>
                          ))}
                        </div>
                      </div>
                      <label className="ac-field">
                        <span>
                          Anything the team should know? <em>(optional)</em>
                        </span>
                        <textarea
                          rows={2}
                          value={claimDraft.note}
                          maxLength={LIMITS.claimNote.max}
                          placeholder="e.g. I led audio on The Last Lantern in Season 2"
                          onChange={(e) => setClaimDraft((c) => ({ ...c, note: e.target.value }))}
                        />
                      </label>
                      {claimMsg && (
                        <p className="ac-error" role="alert">
                          {claimMsg}
                        </p>
                      )}
                      <div className="ac-rowbtns">
                        <button type="button" className="btn sm" disabled={claimBusy} onClick={sendClaim}>
                          {claimBusy ? "Sending..." : "Send for review"}
                          <Arrow />
                        </button>
                        <button type="button" className="ac-textbtn" onClick={() => setClaimOpen(false)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </section>

            {/* ---------- save ---------- */}
            <div className="ac-savebar">
              {error && (
                <p className="ac-error" role="alert">
                  {error}
                </p>
              )}
              {savedAt > 0 && !error && (
                <p className="ac-saved" role="status">
                  Saved. {justCreated ? "Your profile is created." : "Your changes are in."} It appears on
                  the members page after the next site publish.
                </p>
              )}
              <button type="button" className="btn" disabled={saving} onClick={save}>
                {saving ? "Saving..." : isCreate ? "Create my profile" : "Save changes"}
                <Arrow />
              </button>
            </div>

            {!isCreate && (
              <section className="ac-card">
                <h2>Works</h2>
                <p className="ac-dim">
                  Games, art, tools, anything you made. Up to {LIMITS.maxWorks} works, each with a link; images
                  only from the allowed hosts.
                </p>
                <WorksEditor works={works} onChange={setWorks} />
                {worksError && (
                  <p className="ac-error" role="alert">
                    {worksError}
                  </p>
                )}
                {worksSavedAt > 0 && !worksError && (
                  <p className="ac-saved" role="status">
                    Works saved. They appear on your profile after the next site publish.
                  </p>
                )}
                <button type="button" className="btn" disabled={worksSaving} onClick={saveAllWorks}>
                  {worksSaving ? "Saving..." : "Save works"}
                  <Arrow />
                </button>
              </section>
            )}
          </>
        )}
      </main>
      <Footer m={m} />
    </>
  );
}
