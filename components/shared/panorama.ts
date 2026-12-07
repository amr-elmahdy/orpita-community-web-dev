"use client";

import { useEffect, useState } from "react";

/** Panorama glow colours: read from a banner image so the glow behind the featured card follows the picture. */

/** Lifts a banner colour to a glow: keeps its hue, with enough saturation and a mid lightness. */
function tint(r: number, g: number, b: number) {
  const hi = Math.max(r, g, b) / 255;
  const lo = Math.min(r, g, b) / 255;
  const l = (hi + lo) / 2;
  const d = hi - lo;
  let h = 0;
  if (d) {
    if (hi * 255 === r) h = ((g - b) / 255 / d) % 6;
    else if (hi * 255 === g) h = (b - r) / 255 / d + 2;
    else h = (r - g) / 255 / d + 4;
  }
  h = Math.round((h * 60 + 360) % 360);
  const sat = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  return `hsl(${h} ${Math.round(Math.max(0.55, Math.min(0.9, sat)) * 100)}% ${Math.round(Math.max(0.42, Math.min(0.58, l + 0.12)) * 100)}%)`;
}

/** Reads three tints (left, middle, right) from a tiny 3x1 copy of the image. Calls back once; silent if the image can't be read. */
function readBannerTints(src: string, done: (tints: string[]) => void) {
  const img = new Image();
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 3;
      canvas.height = 1;
      const ctx = canvas.getContext("2d", { willReadFrequently: true });
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 3, 1);
      const px = ctx.getImageData(0, 0, 3, 1).data;
      done([0, 1, 2].map((k) => tint(px[k * 4] ?? 0, px[k * 4 + 1] ?? 0, px[k * 4 + 2] ?? 0)));
    } catch {
      // Cross-origin or blocked canvas: the CSS keeps its purple fallback.
    }
  };
  img.src = src;
}

/** Hook: panorama tints for a list of banner images (index-aligned), and every banner decoded ahead of the first slide-in. */
export function useBannerTints(srcs: string[]) {
  const [tints, setTints] = useState<string[][]>([]);
  const key = srcs.join("|");
  useEffect(() => {
    let live = true;
    srcs.forEach((src, i) => {
      readBannerTints(src, (out) => {
        if (live) setTints((t) => { const next = [...t]; next[i] = out; return next; });
      });
      const im = new Image();
      im.src = src;
      im.decode?.().catch(() => {});
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return tints;
}
