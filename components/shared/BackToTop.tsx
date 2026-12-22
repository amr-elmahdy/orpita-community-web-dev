"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

/** Footer "Back to top": jumps to the top, smoothly unless the reader asked for less motion. */
export default function BackToTop({ locale }: { locale?: Locale } = {}) {
  const [lang, setLang] = useState<Locale>(locale ?? "en");
  useEffect(() => {
    if (!locale && document.documentElement.lang === "ar") setLang("ar");
  }, [locale]);
  return (
    <a
      href="#top"
      className="of-up"
      onClick={(event) => {
        event.preventDefault();
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        });
      }}
    >
      {lang === "ar" ? "ارجع لفوق" : "Back to top"}
    </a>
  );
}
