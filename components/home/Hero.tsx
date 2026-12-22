/** Home hero: headline, intro and the animated word, wave and mascots. */
import type { Messages } from "@/i18n";
import Arrow from "../shared/Arrow";
import Button from "../shared/Button";
import HeroMotion from "./HeroMotion";
import HeroMascots from "./HeroMascots";
import HeroStars from "./HeroStars";
import HeroWave from "./HeroWave";
import HeroWash from "../shared/HeroWash";

export default function Hero({ locale, messages }: { locale: string; messages: Messages }) {
  const t = messages.hero;
  return (
    <header className="hero hero9 type-variant">
      <HeroWash />
      <HeroMascots />
      <HeroStars />
      <HeroWave />
      <div className="hero9-content">
        <h1 id="hero9-heading" aria-label={t.label}>
          <span aria-hidden="true" className="h9-line h9-top">
            {t.top}
          </span>
          <span aria-hidden="true" className="h9-line h9-final">
            <span id="hero9-word">{t.home}</span>
            <i aria-hidden="true"></i>
          </span>
          <span aria-hidden="true" className="h9-line h9-middle">
            {t.middle}
          </span>
        </h1>
        <p className="h9-desc">{t.desc}</p>
        <div className="acts h9-acts">
          <Button variant="primary" href={`/${locale}/join/`} dataTrack="hero-join">
            {t.join} <Arrow />
          </Button>
          <Button variant="secondary" href="#games">
            {t.projects} <Arrow />
          </Button>
        </div>
        <div aria-label={t.statsLabel} className="h21-stats">
          {t.stats.map((stat, i) => (
            <div key={stat.label}>
              <strong data-hero-count={stat.value} data-suffix={i === 0 ? "+" : undefined}>
                {`${stat.value}${stat.suffix}`}
              </strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
      <HeroMotion
        pause={t.pause}
        resume={t.resume}
        words={{ entrance: t.entranceWords, steady: t.steadyWords, home: t.home }}
      />
      <a aria-hidden="true" aria-label={t.foot} className="h9-foot" href="#games" tabIndex={-1}>
        <span></span>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 4v15m-6-6 6 6 6-6"></path>
        </svg>
      </a>
    </header>
  );
}
