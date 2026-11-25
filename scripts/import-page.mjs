// One-off helper used to move a page from the old site's content files into content/*.json.
// Usage: node scripts/import-page.mjs game <slug> | article <slug>   (needs OLD_SITE=/path/to/old/repo)
import { writeFileSync } from 'node:fs';
const old = process.env.OLD_SITE;
const [kind, slug] = process.argv.slice(2);
const img = (p) => p.replace('/assets/imgs/', '/images/');
const langs = ['en', 'ar'];
if (kind === 'game') {
  const { games } = await import(`${old}/content/games.mjs`);
  const g = games.find((x) => x.slug === slug);
  const out = {};
  for (const l of langs) {
    const blocks = [];
    for (const s of g.sections) {
      if (s.onlyLang && s.onlyLang !== l) continue;
      const h = s.h[l];
      if (s.type === 'text') blocks.push({ type: 'text', heading: h, paragraphs: s.p.map((p) => p[l]) });
      if (s.type === 'shots') blocks.push({ type: 'gallery', heading: h, images: s.items.map((i) => ({ src: img(i.src), width: i.w, height: i.h, alt: i.alt[l] })) });
      if (s.type === 'steps' || s.type === 'cards') blocks.push({ type: 'cards', heading: h, items: s.items.map(([t, x]) => ({ title: t[l], text: x[l] })) });
      if (s.type === 'keys') blocks.push({ type: 'keys', heading: h, items: s.items.map(([k, a]) => ({ key: k, action: a[l] })) });
      if (s.type === 'stats') blocks.push({ type: 'stats', heading: h, items: s.items.map(([v, lab]) => ({ value: typeof v === 'string' ? v : v[l], label: lab[l] })), note: s.note?.[l] });
      if (s.type === 'quotes') blocks.push({ type: 'quotes', heading: h, items: s.items.map(([text, who]) => ({ text, who })), note: s.note?.[l] });
      if (s.type === 'team') blocks.push({ type: 'team', heading: h, note: s.note?.[l], groups: s.groups.map(([t, ps]) => ({ title: t[l], people: ps.map(([name, role]) => ({ name, role: role[l] })) })) });
    }
    out[l] = { kicker: g.kicker[l], tagline: g.tagline[l], description: g.description[l], facts: g.facts.map(([a, b]) => [a[l], b[l]]), blocks };
  }
  writeFileSync(`content/games/${slug}.json`, JSON.stringify(out, null, 1));
} else {
  const { articles } = await import(`${old}/content/articles.mjs`);
  const a = articles.find((x) => x.slug === slug);
  const out = {};
  for (const l of langs) {
    const x = a[l];
    const fig = (n) => ({ src: img(a.images[n].src), width: a.images[n].w, height: a.images[n].h, alt: a.images[n][l], caption: a.images[n].cap?.[l] });
    const blocks = [];
    for (const s of x.sections) {
      blocks.push({ type: 'text', heading: s.h.join(''), paragraphs: s.p, list: s.list });
      const ns = s.imgs || (s.img !== undefined ? [s.img] : []);
      if (ns.length) blocks.push({ type: 'figures', images: ns.map(fig) });
    }
    out[l] = { title: x.title, subtitle: x.subtitle, description: x.description, blocks, cta: x.cta, source: x.source };
  }
  writeFileSync(`content/news/${slug}.json`, JSON.stringify({ hero: img(a.hero), published: a.date, text: out }, null, 1));
}
