/** Site footer. */
import Link from "next/link";
import { SITE } from "@/lib/site";
import type { Messages } from "@/i18n";

export default function Footer({ m }: { m: Messages }) {
  return (
    <footer>
      <div className="wrap">
        <span>{m.footer.copyright}</span>
        <Link className="foot-ai" href="/en/ai/" hrefLang="en">For AI agents</Link>
        <span dir="ltr">{SITE.email}</span>
      </div>
    </footer>
  );
}
