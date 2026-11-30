/**
 * Old-domain links: pages that exist on this site stay local, the rest go to the
 * under-construction page. Runs again whenever React adds or replaces links.
 */
(function () {
  const PAGES: Record<string, true> = {
    "/en/": true,
    "/ar/": true,
    "/en/games/": true,
    "/en/news/": true,
    "/en/about/": true,
    "/en/join/": true,
    "/en/seasons/": true,
    "/en/news/brackeys-game-jam-2026-2/": true,
    "/en/news/gmtk-game-jam-2026/": true,
    "/en/news/orpita-mini-game-jam-2026/": true,
    "/en/news/gmtk-game-jam-2025/": true,
    "/en/news/fcai-gd-club-jam-3/": true,
  };
  const OLD_DOMAIN = /^https?:\/\/orpita-studio\.web\.app(\/[^#?]*)?([#?].*)?$/;
  let pending = 0;

  function fix(): void {
    pending = 0;
    document
      .querySelectorAll<HTMLAnchorElement>('a[href*="orpita-studio.web.app"]')
      .forEach((link) => {
        const match = OLD_DOMAIN.exec(link.getAttribute("href") ?? "");
        if (!match) return;
        const path = match[1] || "/";
        link.setAttribute("href", PAGES[path] ? path + (match[2] || "") : "/en/under-construction/");
      });
  }

  function schedule(): void {
    if (!pending) pending = window.setTimeout(fix, 60);
  }

  fix();
  new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
})();
