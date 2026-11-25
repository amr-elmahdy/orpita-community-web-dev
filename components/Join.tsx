import Arrow from "./Arrow";

export default function Join() {
  return (
    <section className="cta closing-connect" id="join">
      <div className="closing-intro">
        <span className="mono">YOUR NEXT STEP</span>
        <h2 className="section-title">Make your next move with Orpita.</h2>
        <p>
          Join the community, or start a conversation about working together.
        </p>
      </div>
      <div className="closing-paths">
        <article className="closing-path">
          <span className="mono">FOR FUTURE MEMBERS</span>
          <h3>Find your place in the team.</h3>
          <p>
            Bring your passion for games. Explore the roles and ways to join
            Orpita Community.
          </p>
          <a
            className="btn"
            href="https://orpita-studio.web.app/en/about/join-us/"
          >
            Explore team roles
            <Arrow />
          </a>
        </article>
        <article className="closing-path">
          <span className="mono">FOR BUSINESS & PARTNERSHIPS</span>
          <h3>Start a conversation.</h3>
          <p>
            Have a partnership or business inquiry? Get in touch with Orpita
            Community.
          </p>
          <a
            className="btn closing-business"
            href="mailto:orpitastudios@gmail.com"
          >
            Email the team
            <Arrow />
          </a>
        </article>
      </div>
    </section>
  );
}
