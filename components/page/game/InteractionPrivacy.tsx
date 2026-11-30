/** Shared disclosure stays visible through rating and comment steps. */
export default function InteractionPrivacy() {
  const appCheckEnabled = Boolean(process.env.NEXT_PUBLIC_APPCHECK_SITE_KEY?.trim());
  return (
    <p className="gp-interaction-privacy" lang="en" dir="ltr">
      We keep a random anonymous account in your browser so you can rate each game once.
      {" "}We do not store IP addresses or fingerprint visitors.
      {appCheckEnabled && <>
        {" "}We use Google reCAPTCHA to help block bots. Google&apos;s{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">Privacy Policy</a>
        {" "}and <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer">Terms of Service</a> apply.
      </>}
    </p>
  );
}
