import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";

/** Landing page for links to pages that are not built yet. English copy on both routes. */
export default function UnderConstructionPage({ locale }: { locale: Locale }) {
  const messages = getMessages("en");
  return (
    <>
      <PageShell locale={locale} messages={messages} background={false}>
        <span
          className="hero9"
          style={{ display: "none" }}
          aria-hidden="true"
        />
        <section className="orp-uc">
          <div className="box">
            <img src="/images/orpita.webp" alt="Orpita" width={686} height={669} />
            <h1>This page is under construction</h1>
            <p>
              We are still building it. Meanwhile, explore our games or read the
              latest news.
            </p>
            <div className="acts">
              <Button variant="primary" href={`/${locale}/`}>
                Back to home
                <Arrow />
              </Button>
              <Button variant="secondary" href={`/${locale}/games/`}>
                Explore games
              </Button>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
