import Arrow from "./Arrow";
import RolesGrid from "./RolesGrid";
import WorkCycle from "./WorkCycle";
import WorkMascot from "./WorkMascot";

export default function HowWeWork() {
  return (
    <section className="season-cycle" id="how">
      <div className="wrap">
        <div className="work-heading how-heading">
          <WorkMascot />
          <h2 className="section-title">How we work</h2>
          <p>
            A season of learning, making and growing together. Here is how we
            turn shared ambition into real work.
          </p>
        </div>
        <WorkCycle />
      </div>
      <div className="join-roles" id="who-can-join">
        <div className="wrap">
          <div className="roles-heading">
            <h3 className="section-title">Who can join?</h3>
            <p>
              A passion for games is enough. You do not need a technical
              background to join.
            </p>
          </div>
          <RolesGrid />
          <div className="section-action">
            <a
              className="btn section-primary"
              href="https://orpita-studio.web.app/en/about/join-us/#open-position"
            >
              See all roles <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
