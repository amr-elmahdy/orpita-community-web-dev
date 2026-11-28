"use client";

import { useState } from "react";
import { IMAGE_HOST_RE } from "@/lib/profiles/model";
import type { PublicWork } from "@/lib/profiles/server";

/** External-link mark, same as the games pages use. */
function ExternalIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <path d="M15 3h6v6" />
      <path d="M10 14 21 3" />
    </svg>
  );
}

function WorkImage({ src, alt }: { src: string; alt: string }) {
  const [broken, setBroken] = useState(false);
  // Safe rendering: allowlisted hosts only, plain <img>, no embeds or iframes.
  if (broken || !IMAGE_HOST_RE.test(src)) return null;
  return (
    <img
      className="wk-image"
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
    />
  );
}

/** The works gallery on a public profile: image, title, description, one link. */
export default function WorksGallery({ works }: { works: PublicWork[] }) {
  if (works.length === 0) return null;
  return (
    <section className="wk-section">
      <h2 className="wk-title">Works</h2>
      <ul className="wk-list">
        {works.map((w) => (
          <li key={w.id} className="wk-card">
            {w.imageUrl && <WorkImage src={w.imageUrl} alt={`${w.title} preview`} />}
            <div className="wk-body">
              <h3 className="wk-name">{w.title}</h3>
              {w.description && <p className="wk-desc">{w.description}</p>}
              <a className="wk-link" href={w.link} target="_blank" rel="noopener">
                <ExternalIcon />
                Open
              </a>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
