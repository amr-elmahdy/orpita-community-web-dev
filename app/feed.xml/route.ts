/** RSS feed for news articles (English; Arabic articles link from each item's page). */
import { articles } from '@/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function GET() {
  const items = [...articles]
    .sort((a, b) => b.published.localeCompare(a.published))
    .map((a) => {
      const url = `${SITE.origin}/en/news/${a.slug}/`;
      return `<item><title>${esc(a.text.en.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(a.published).toUTCString()}</pubDate><description>${esc(a.text.en.description)}</description></item>`;
    })
    .join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Orpita Community News</title><link>${SITE.origin}/en/news/</link><description>Game jam results and community news from Orpita Community, Egypt.</description>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
