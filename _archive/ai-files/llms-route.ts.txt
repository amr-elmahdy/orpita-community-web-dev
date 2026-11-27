/** /llms.txt: a plain-text summary for AI tools (same data as /ai.json). */
import { aiFacts, llmsText } from '@/components/page/ai/data';

export const dynamic = 'force-static';

export function GET() {
  return new Response(llmsText(aiFacts()), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
