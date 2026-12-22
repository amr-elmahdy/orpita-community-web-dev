"use client";

import { useEffect, useRef, useState } from "react";
import type { Img } from "@/content/types";
import type { Locale } from "@/i18n/config";

/**
 * An article image at the size its shape earns: wide art runs the column,
 * square and portrait posters sit narrower and centred instead of taking a
 * whole screen. Clicking opens the full image in a lightbox.
 */
export default function ArticleImage({ image, shape, locale = "en" }: { image: Img; shape: "wide" | "standard" | "square" | "portrait"; locale?: Locale }) {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const openerEl = opener.current;
    closeBtn.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      /* Only the close button is focusable in the lightbox: keep Tab on it. */
      if (e.key === "Tab") {
        e.preventDefault();
        closeBtn.current?.focus();
      }
    };
    addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      openerEl?.focus();
    };
  }, [open]);

  return (
    <figure className={`ar-image ar-image-${shape}`}>
      <button type="button" ref={opener} className="ar-image-btn" onClick={() => setOpen(true)} aria-label={locale === "ar" ? `شوفها أكبر: ${image.alt}` : `View larger: ${image.alt}`}>
        <img src={image.src} width={image.width} height={image.height} alt={image.alt} loading="lazy" />
      </button>
      {image.caption && <figcaption>{image.caption}</figcaption>}
      {open && (
        <div className="ar-lightbox" role="dialog" aria-modal="true" aria-label={image.alt} onClick={() => setOpen(false)}>
          <button type="button" ref={closeBtn} className="ar-lightbox-close" aria-label={locale === "ar" ? "اقفل الصورة" : "Close image"}>
            ×
          </button>
          <img src={image.src} width={image.width} height={image.height} alt={image.alt} onClick={(e) => e.stopPropagation()} />
          {image.caption && <p>{image.caption}</p>}
        </div>
      )}
    </figure>
  );
}
