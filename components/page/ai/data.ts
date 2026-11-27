import { getGame } from "@/content";
import { getMessages } from "@/i18n";
import { getGames } from "@/data/games";
import { newsRows, KIND_LABELS, seasonLabel } from "../news/data";
import { SITE } from "@/lib/site";

/**
 * Facts for the AI agents page, /llms.txt and the JSON-LD. Everything is read from the same data the visible site uses
 * (English text), so the three always agree. No play counts or ratings: they change and would go stale.
 */
const abs = (path: string) => (path.startsWith("http") ? path : `${SITE.origin}${path}`);

export function aiFacts() {
  const m = getMessages("en");
  const games = getGames("en", m)
    .sort((a, b) => a.title.localeCompare(b.title))
    .map((g) => ({
      slug: g.slug,
      title: g.title,
      jam: g.jam,
      kind: g.kind,
      description: g.lead,
      published: g.published,
      platforms: g.platforms.map((p) => g.platformLabels[p]),
      page: abs(g.url),
      itch: getGame(g.slug)?.playUrl ?? null,
    }));
  const news = newsRows("en").map((a) => ({
    title: a.title,
    type: KIND_LABELS[a.kind],
    season: seasonLabel(a.season),
    date: a.dateLabel,
    description: a.description,
    page: abs(a.href),
  }));
  return {
    name: "Orpita Community",
    about: m.hero.desc,
    short: m.meta.organizationDescription,
    origin: SITE.origin,
    email: SITE.email,
    itch: "https://orpita-community.itch.io/",
    stats: m.hero.stats.map((s) => ({ label: s.label, value: `${s.value}${s.suffix}` })),
    phases: m.how.phases.map((p) => ({ name: p.name, text: p.paragraphs[0], note: "note" in p ? (p as { note?: string }).note : undefined })),
    roles: m.how.roles,
    whoText: m.how.whoText,
    timeline: m.story.milestones.map((x) => ({ date: x.date, title: x.title, text: x.text })),
    next: m.story.next,
    games,
    news,
    updated: new Date().toISOString().slice(0, 10),
  };
}
export type AiFacts = ReturnType<typeof aiFacts>;

export function llmsText(f: AiFacts): string {
  const L: string[] = [];
  L.push(`# ${f.name}`, "", `> ${f.short}`, "");
  L.push(`Official name: ${f.name}. Website: ${f.origin}/en/ . Contact: ${f.email} . itch.io: ${f.itch}`, `Human-readable version of this file: ${f.origin}/en/ai/ . Last updated: ${f.updated}.`, "");
  L.push("## Numbers", ...f.stats.map((s) => `- ${s.label}: ${s.value}`), "");
  L.push("## Pages", `- [Home](${f.origin}/en/): who we are`, `- [Games](${f.origin}/en/games/): all games`, `- [News](${f.origin}/en/news/): articles and updates`, `- [For AI agents](${f.origin}/en/ai/): this information as a page`, "");
  L.push("## Games", ...f.games.map((g) => `- [${g.title}](${g.page}): ${g.kind}, made for ${g.jam}, published ${g.published}. ${g.description}${g.itch ? ` Play: ${g.itch}` : ""}`), "");
  L.push("## News", ...f.news.map((n) => `- [${n.title}](${n.page}): ${n.type}, ${n.season}, ${n.date}`), "");
  L.push("## How to refer to us", `- Name: ${f.name} (not "Orpita Studio").`, `- One line: ${f.short}`, `- Canonical website: ${f.origin}/en/`, "");
  return L.join("\n");
}

export function aiJsonLd(f: AiFacts) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${f.origin}/#organization`, name: f.name, url: `${f.origin}/en/`, description: f.short, email: f.email, sameAs: [f.itch] },
      {
        "@type": "ItemList",
        name: "Orpita Community games",
        itemListElement: f.games.map((g, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "VideoGame", name: g.title, description: g.description, url: g.page, genre: g.kind, gamePlatform: g.platforms, datePublished: g.published, sameAs: g.itch ?? undefined, publisher: { "@id": `${f.origin}/#organization` } },
        })),
      },
      {
        "@type": "ItemList",
        name: "Orpita Community news",
        itemListElement: f.news.map((n, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Article", headline: n.title, description: n.description, url: n.page, publisher: { "@id": `${f.origin}/#organization` } } })),
      },
    ],
  };
}
