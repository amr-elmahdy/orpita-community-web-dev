import Arrow from "./Arrow";
import HeroMotion from "./HeroMotion";
import HeroMascots from "./HeroMascots";
import HeroWave from "./HeroWave";

export default function Hero() {
  return (
    <header className="hero hero9 type-variant">
      <HeroMascots />
      <HeroWave />
      <div className="hero9-content">
        <h1
          id="hero9-heading"
          aria-label="A community for game makers to make a difference in Egypt&apos;s games industry"
        >
          <span aria-hidden="true" className="h9-line h9-top">
            A community for
          </span>
          <span aria-hidden="true" className="h9-line h9-final">
            <span id="hero9-word">GAME MAKERS</span>
            <i aria-hidden="true"></i>
          </span>
          <span aria-hidden="true" className="h9-line h9-middle">
            to make a difference in Egypt&apos;s games industry
          </span>
        </h1>
        <p className="h9-desc">
          Orpita is an Egyptian game development community bringing developers,
          artists, designers and more together to learn, collaborate and make
          games that shape the future of Egypt&apos;s games industry.
        </p>
        <div className="acts h9-acts">
          <a className="btn" href="#join">
            Join the community <Arrow />
          </a>
          <a className="btn s" href="#games">
            See our projects <Arrow />
          </a>
        </div>
        <div aria-label="Community in numbers" className="h21-stats">
          <div>
            <strong data-hero-count="52" data-suffix="+">
              52+
            </strong>
            <span>Participants</span>
          </div>
          <div>
            <strong data-hero-count="5">5+</strong>
            <span>Games made</span>
          </div>
          <div>
            <strong data-hero-count="5">5+</strong>
            <span>Game jams</span>
          </div>
          <div>
            <strong data-hero-count="35">35+</strong>
            <span>Learning sessions</span>
          </div>
        </div>
      </div>
      <HeroMotion />
      <a aria-label="Explore how we work" className="h9-foot" href="#how">
        <span></span>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 4v15m-6-6 6 6 6-6"></path>
        </svg>
      </a>
    </header>
  );
}
