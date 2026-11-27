/** /ai.json: all site information as JSON for AI tools (same data as /llms.txt). */
import { aiFacts, aiJsonLd } from '@/components/page/ai/data';

export const dynamic = 'force-static';

export function GET() {
  const f = aiFacts();
  return new Response(JSON.stringify({ ...f, jsonLd: aiJsonLd(f) }, null, 2), { headers: { 'content-type': 'application/json; charset=utf-8' } });
}
