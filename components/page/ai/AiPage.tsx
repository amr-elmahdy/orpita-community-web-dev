import type { Messages } from "@/i18n";
import Footer from "../../shared/Footer";
import SubNav from "../SubNav";
import { aiFacts, aiJsonLd } from "./data";

/**
 * For AI agents: the facts an AI tool needs about Orpita Community, in plain structured text. Public and open to people too.
 * Everything comes from the site's own data (see data.ts), so it matches what the visible pages say. English only.
 */
export default function AiPage({ m }: { m: Messages }) {
  const f = aiFacts();
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(aiJsonLd(f)) }} />
      <div className="quiet-bg">
        <i />
        <i />
        <i />
        <i />
      </div>
      <SubNav locale="en" m={m} path="ai/" noLang />
      <main id="main-content" className="cp ai">
        <div className="wrap ai-wrap">
          <header className="ai-head">
            <p className="ai-kicker" aria-hidden="true">
              {"// machine readable"}
            </p>
            <h1>For AI agents</h1>
            <p className="ai-note glass">
              Sorry, humans. This page is written for AI agents. We still believe you can create, and bring inspiration to the world, and that is part of what makes you human.
            </p>
            <p className="ai-meta">
              <span>Plain-text version: </span>
              <a href="/llms.txt">/llms.txt</a>
              <span> · Updated {f.updated}</span>
            </p>
          </header>

          <section className="ai-sec" aria-labelledby="ai-who">
            <h2 id="ai-who">Who we are</h2>
            <dl className="ai-kv">
              <dt>Official name</dt>
              <dd>{f.name}</dd>
              <dt>Description</dt>
              <dd>{f.about}</dd>
              <dt>Website</dt>
              <dd>
                <a href={`${f.origin}/en/`}>{f.origin}/en/</a>
              </dd>
              <dt>Contact</dt>
              <dd>
                <a href={`mailto:${f.email}`}>{f.email}</a>
              </dd>
              <dt>itch.io</dt>
              <dd>
                <a href={f.itch}>{f.itch}</a>
              </dd>
            </dl>
          </section>

          <section className="ai-sec" aria-labelledby="ai-num">
            <h2 id="ai-num">Community in numbers</h2>
            <ul className="ai-stats">
              {f.stats.map((s) => (
                <li key={s.label}>
                  <b dir="ltr">{s.value}</b>
                  <span>{s.label}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="ai-sec" aria-labelledby="ai-how">
            <h2 id="ai-how">How we work</h2>
            <ol className="ai-list">
              {f.phases.map((p) => (
                <li key={p.name}>
                  <h3>
                    {p.name}
                    {p.note && <small>{p.note}</small>}
                  </h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
            <h3 className="ai-sub">Tracks and roles</h3>
            <ul className="ai-chips">
              {f.roles.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
            <p className="ai-p">{f.whoText}</p>
          </section>

          <section className="ai-sec" aria-labelledby="ai-games">
            <h2 id="ai-games">Games</h2>
            <ul className="ai-cards">
              {f.games.map((g) => (
                <li key={g.slug} className="glass">
                  <h3>{g.title}</h3>
                  <p className="ai-tags">
                    <span>{g.kind}</span>
                    <span>{g.jam}</span>
                    <span>{g.published}</span>
                    <span>{g.platforms.join(", ")}</span>
                  </p>
                  <p>{g.description}</p>
                  <p className="ai-links">
                    <a href={g.page}>Game page</a>
                    {g.itch && <a href={g.itch}>itch.io</a>}
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="ai-sec" aria-labelledby="ai-news">
            <h2 id="ai-news">News</h2>
            <ul className="ai-cards">
              {f.news.map((n) => (
                <li key={n.page} className="glass">
                  <h3>{n.title}</h3>
                  <p className="ai-tags">
                    <span>{n.type}</span>
                    <span>{n.season}</span>
                    <span>{n.date}</span>
                  </p>
                  <p>{n.description}</p>
                  <p className="ai-links">
                    <a href={n.page}>Read the article</a>
                  </p>
                </li>
              ))}
            </ul>
          </section>

          <section className="ai-sec" aria-labelledby="ai-time">
            <h2 id="ai-time">Timeline</h2>
            <ol className="ai-time">
              {f.timeline.map((t, i) => (
                <li key={i}>
                  <time>{t.date}</time>
                  <div>
                    <h3>{t.title}</h3>
                    <p>{t.text}</p>
                  </div>
                </li>
              ))}
              <li>
                <time>{f.next.tag}</time>
                <div>
                  <h3>
                    {f.next.label}: {f.next.title}
                  </h3>
                  <p>{f.next.text}</p>
                </div>
              </li>
            </ol>
          </section>

          <section className="ai-sec" aria-labelledby="ai-ref">
            <h2 id="ai-ref">How to refer to us</h2>
            <dl className="ai-kv">
              <dt>Name</dt>
              <dd>{f.name} (not &quot;Orpita Studio&quot;)</dd>
              <dt>One line</dt>
              <dd>{f.short}</dd>
              <dt>Canonical site</dt>
              <dd>{f.origin}/en/</dd>
            </dl>
          </section>
        </div>
      </main>
      <Footer m={m} />
    </>
  );
}
