"use client";

import { useEffect, useRef, useState } from "react";
import {
  GoogleAuthProvider,
  isSignInWithEmailLink,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  type Auth,
} from "firebase/auth";
import type { Locale } from "@/i18n/config";
import type { Messages } from "@/i18n";
import { profilesAuth, profilesConfigured, profilesProjectId } from "@/lib/profiles/firebase";
import SubNav from "../SubNav";
import Footer from "../../shared/Footer";
import Arrow from "../../shared/Arrow";

const EMAIL_KEY = "orpita-signin-email";

const GoogleMark = () => (
  <svg className="ac-g" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
    <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.9 1.2 8 3l5.7-5.7C34.3 6.1 29.4 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
    <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
    <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C41 35.4 44 30.2 44 24c0-1.3-.1-2.6-.4-3.9z" />
  </svg>
);

type Stage =
  | { kind: "busy" }
  | { kind: "form" }
  | { kind: "sent"; email: string }
  | { kind: "need-email" }
  | { kind: "error"; message: string };

const friendly = (code: string): string => {
  switch (code) {
    case "auth/invalid-email":
      return "That email address does not look right.";
    case "auth/unauthorized-continue-uri":
    case "auth/invalid-continue-uri":
      return "This sign-in link is not allowed for this site yet. Try Google sign-in.";
    case "auth/invalid-action-code":
    case "auth/expired-action-code":
      return "This sign-in link expired. Send yourself a new one.";
    case "auth/network-request-failed":
      return "No connection. Check your network and try again.";
    case "auth/too-many-requests":
    case "auth/quota-exceeded":
      return "Email sign-in hit its daily limit. Google sign-in still works.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled yet.";
    default:
      return "Something went wrong. Try again.";
  }
};

/** Send the email link with a return URL on this same page. */
async function sendLink(auth: Auth, email: string, locale: Locale) {
  const url = `${window.location.origin}/${locale}/signin/`;
  await sendSignInLinkToEmail(auth, email, { url, handleCodeInApp: true });
  window.localStorage.setItem(EMAIL_KEY, email);
}

/** Sign-in: Google or a passwordless email link. No passwords anywhere. */
export default function SignInPage({ locale, m }: { locale: Locale; m: Messages }) {
  const [stage, setStage] = useState<Stage>({ kind: "busy" });
  const [email, setEmail] = useState("");
  const [emailOpen, setEmailOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const configured = profilesConfigured();

  useEffect(() => {
    if (!configured) {
      setStage({ kind: "form" });
      return;
    }
    const auth = profilesAuth();
    let cancelled = false;

    // A returning email-link sign-in lands back on this page with the code in the URL.
    if (isSignInWithEmailLink(auth, window.location.href)) {
      const saved = window.localStorage.getItem(EMAIL_KEY);
      if (!saved) {
        setStage({ kind: "need-email" });
      } else {
        signInWithEmailLink(auth, saved, window.location.href)
          .then(() => {
            window.localStorage.removeItem(EMAIL_KEY);
            window.location.replace(`/${locale}/profile/edit/`);
          })
          .catch((e) => !cancelled && setStage({ kind: "error", message: friendly(e?.code ?? "") }));
      }
      return () => {
        cancelled = true;
      };
    }

    // A Google redirect sign-in (phones) resolves here on return.
    getRedirectResult(auth)
      .then((r) => {
        if (r?.user) window.location.replace(`/${locale}/profile/edit/`);
      })
      .catch((e) => !cancelled && setStage({ kind: "error", message: friendly(e?.code ?? "") }));

    // Already signed in? Straight to the profile.
    const off = onAuthStateChanged(auth, (u) => {
      if (u && !cancelled) window.location.replace(`/${locale}/profile/edit/`);
    });
    const t = window.setTimeout(() => !cancelled && setStage((s) => (s.kind === "busy" ? { kind: "form" } : s)), 1200);
    return () => {
      cancelled = true;
      off();
      window.clearTimeout(t);
    };
  }, [configured, locale]);

  const google = async () => {
    setStage({ kind: "busy" });
    const auth = profilesAuth();
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      window.location.replace(`/${locale}/profile/edit/`);
    } catch (e) {
      const code = (e as { code?: string })?.code ?? "";
      if (code === "auth/popup-blocked" || code === "auth/cancelled-popup-request" || code === "auth/popup-closed-by-user") {
        // Phones and strict browsers: fall back to a full-page redirect.
        try {
          await signInWithRedirect(auth, new GoogleAuthProvider());
          return;
        } catch (e2) {
          setStage({ kind: "error", message: friendly((e2 as { code?: string })?.code ?? "") });
          return;
        }
      }
      setStage({ kind: "error", message: friendly(code) });
    }
  };

  const sendEmail = async () => {
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setStage({ kind: "error", message: "That email address does not look right." });
      emailRef.current?.focus();
      return;
    }
    setSending(true);
    try {
      await sendLink(profilesAuth(), v, locale);
      setStage({ kind: "sent", email: v });
    } catch (e) {
      setStage({ kind: "error", message: friendly((e as { code?: string })?.code ?? "") });
    } finally {
      setSending(false);
    }
  };

  const completeWithEmail = async () => {
    const v = email.trim();
    if (!v) return;
    setSending(true);
    try {
      await signInWithEmailLink(profilesAuth(), v, window.location.href);
      window.localStorage.removeItem(EMAIL_KEY);
      window.location.replace(`/${locale}/profile/edit/`);
    } catch (e) {
      setStage({ kind: "error", message: friendly((e as { code?: string })?.code ?? "") });
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale={locale} m={m} path="signin/" />
      <main className="wrap ac-main">
        <section className="ac-card ac-signin">
          <p className="mono">Members</p>
          <h1>
            Sign in to <span className="grad">Orpita Community</span>
          </h1>
          <p className="ac-lead">
            One account for your member profile. No passwords: sign in with Google, or we email you a
            one-time link.
          </p>

          {!configured && (
            <div className="ac-note" role="status">
              Member profiles are in private testing. Sign-in opens here when testing starts.
            </div>
          )}

          {configured && stage.kind === "busy" && <p className="ac-dim">One moment...</p>}

          {configured && (stage.kind === "form" || stage.kind === "error") && (
            <>
              <button type="button" className="btn ac-google" onClick={google}>
                <GoogleMark />
                Continue with Google
              </button>
              {!emailOpen && (
                <button type="button" className="ac-textbtn" onClick={() => setEmailOpen(true)}>
                  No Google account? Sign in with an email link
                </button>
              )}
              {emailOpen && (
                <>
                  <div className="ac-or">
                    <span />
                    or
                    <span />
                  </div>
                  <label className="ac-field">
                    <span>Email</span>
                    <input
                      ref={emailRef}
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && sendEmail()}
                    />
                  </label>
                  {stage.kind === "error" && (
                    <p className="ac-error" role="alert">
                      {stage.message}
                    </p>
                  )}
                  <button type="button" className="btn s" disabled={sending} onClick={sendEmail}>
                    {sending ? "Sending..." : "Email me a sign-in link"}
                    <Arrow />
                  </button>
                  <p className="ac-dim ac-small">
                    Email links are limited to a few per day, so Google is the reliable way in. We
                    only use your email to sign you in.
                  </p>
                </>
              )}
            </>
          )}

          {configured && stage.kind === "sent" && (
            <div className="ac-note" role="status">
              <h2>Check your inbox</h2>
              <p>
                We sent a sign-in link to <strong>{stage.email}</strong>. Open it on this device and you
                land straight on your profile. The link works once.
              </p>
              <button type="button" className="btn s sm" onClick={() => setStage({ kind: "form" })}>
                Use a different email
              </button>
            </div>
          )}

          {configured && stage.kind === "need-email" && (
            <>
              <p className="ac-lead">Confirm the email you signed in with to finish.</p>
              <label className="ac-field">
                <span>Email</span>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && completeWithEmail()}
                />
              </label>
              <button type="button" className="btn" disabled={sending} onClick={completeWithEmail}>
                Finish signing in
                <Arrow />
              </button>
            </>
          )}
        </section>
        {configured && process.env.NODE_ENV === "development" && (
          <p className="ac-dim ac-small ac-proj">project: {profilesProjectId()}</p>
        )}
      </main>
      <Footer m={m} />
    </>
  );
}
