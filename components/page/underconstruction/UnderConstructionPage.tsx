import PageShell from "../../shared/PageShell";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n";
import Arrow from "../../shared/Arrow";
import Button from "../../shared/Button";

const COPY = {
  en: {
    title: "This page is under construction",
    text: "We are still building it. Meanwhile, explore our games or read the latest news.",
    home: "Back to home",
    games: "Explore games",
  },
  ar: {
    title: "لسه بنبنيها",
    text: "لسه شغالين عليها. على ما تخلص، بص على ألعابنا أو اقرا آخر الأخبار.",
    home: "ارجع للرئيسية",
    games: "استكشف الألعاب",
  },
};

/** Landing page for links to pages that are not built yet. */
export default function UnderConstructionPage({ locale }: { locale: Locale }) {
  const messages = getMessages(locale);
  const t = COPY[locale];
  return (
    <>
      <PageShell locale={locale} messages={messages} path="under-construction/" background={false}>
        <span
          className="hero9"
          style={{ display: "none" }}
          aria-hidden="true"
        />
        <section className="orp-uc">
          <div className="box">
            <img src="/images/orpita.webp" alt="Orpita" width={686} height={669} />
            <h1>{t.title}</h1>
            <p>{t.text}</p>
            <div className="acts">
              <Button variant="primary" href={`/${locale}/`}>
                {t.home}
                <Arrow />
              </Button>
              <Button variant="secondary" href={`/${locale}/games/`}>
                {t.games}
              </Button>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
