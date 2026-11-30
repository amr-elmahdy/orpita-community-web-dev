/** Site footer. */
import Link from "next/link";
import { SITE } from "@/lib/site";
import type { Messages } from "@/i18n";

export default function Footer({ m }: { m: Messages }) {
  return (
    <footer>
      <div className="wrap">
        <span>{m.footer.copyright}</span>
        <span dir="ltr"><Link href="/en/privacy/">Privacy</Link> · {SITE.email}</span>
      </div>
    </footer>
  );
}
