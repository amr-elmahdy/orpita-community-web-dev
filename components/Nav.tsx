import Arrow from "./Arrow";

export default function Nav() {
  return (
    <nav>
      <img alt="Orpita" src="/images/orpita.webp" />
      <div className="nl">
        <a href="#games">Games</a>
        <a href="#story">Story</a>
      </div>
      <div className="nr">
        <div className="lang">
          <span className="on">EN</span>
          <span>AR</span>
        </div>
        <a className="btn sm" href="#join">
          Join
          <Arrow />
        </a>
      </div>
    </nav>
  );
}
