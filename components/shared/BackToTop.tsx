"use client";

/** Footer "Back to top": jumps to the top, smoothly unless the reader asked for less motion. */
export default function BackToTop() {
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
      Back to top
    </a>
  );
}
