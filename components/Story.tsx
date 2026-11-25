import { news } from "@/data/story";
import Arrow from "./Arrow";
import ArchiveArt from "./ArchiveArt";
import Timeline from "./Timeline";

export default function Story() {
  return (
    <section id="story">
      <div className="wrap">
        <div className="sh">
          <div>
            <h2 className="section-title">Our story</h2>
            <p>The games, people and moments that shape Orpita.</p>
          </div>
        </div>
        <Timeline />
        <div className="journey-news" id="news">
          <div className="news">
            {news.map((item) => (
              <article className="glass nc sp" key={item.title}>
                <div className="im">
                  {item.art ? (
                    <ArchiveArt label="Designed Orpita archive cover, not an event photograph" id="archive-grad-news" />
                  ) : (
                    <img alt={item.alt} loading="lazy" src={item.image} />
                  )}
                </div>
                <div className="nc-copy">
                  <span className="mono">{item.date}</span>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                  <a className="btn news-primary" href={item.href}>
                    Read the article <Arrow />
                  </a>
                </div>
              </article>
            ))}
          </div>
          <div className="journey-all">
            <a className="btn" href="https://orpita-studio.web.app/en/news/">
              See all news <Arrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
