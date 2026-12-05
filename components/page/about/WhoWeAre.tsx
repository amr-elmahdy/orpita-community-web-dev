import AboutMedia from "./AboutMedia";

/**
 * "Who we are": the media frame on one side, the plain text on the other.
 * It lives on the About page and is also the section that opens the home page's story,
 * so both read the same words.
 */
export default function WhoWeAre({ pauseLabel, resumeLabel }: { pauseLabel: string; resumeLabel: string }) {
  return (
    <section className="ab-sec ab-who" id="who-we-are" aria-labelledby="ab-who-title">
      <div className="wrap">
        <div className="ab-split">
          <div className="ab-copy">
            <h2 className="section-title" id="ab-who-title">
              Who we are
            </h2>
            <p>
              Orpita Community is a game development community in Egypt, run by a volunteer team.
              Committees for game design, development, art, audio, media, HR and PR each have their
              own leads, and everyone here learns by making.
            </p>
            <p>
              Together the team runs the seasons: training sessions, our own jams, entries in GMTK
              and Brackeys, partnerships and events, and the games we publish. The people below are
              the ones leading that work.
            </p>
          </div>
          <AboutMedia pauseLabel={pauseLabel} resumeLabel={resumeLabel} />
        </div>
      </div>
    </section>
  );
}
