/** Site footer. */
import Link from "next/link";
import { SITE } from "@/lib/site";
import type { Messages } from "@/i18n";

export default function Footer({ m }: { m: Messages }) {
  return (
    <footer>
      <div className="wrap">
        <span>{m.footer.copyright}</span>
        <a className="foot-ai" href="/llms.txt" rel="alternate" type="text/plain">For AI agents</a>
        <span dir="ltr">{SITE.email}</span>
      </div>
    </footer>
  );
}
