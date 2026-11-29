(function () {
  /* old-domain links: pages that exist on this site stay local, the rest go to the under-construction page */
  var OK = {
    "/en/": 1,
    "/ar/": 1,
    "/en/games/": 1,
    "/en/news/": 1,
    "/en/about/": 1,
    "/en/join/": 1,
    "/en/seasons/": 1,
    "/en/news/brackeys-game-jam-2026-2/": 1,
    "/en/news/gmtk-game-jam-2026/": 1,
    "/en/news/orpita-mini-game-jam-2026/": 1,
    "/en/news/orpita-joined-gmtk2025/": 1,
    "/en/news/fcai-gd-club-jam-3/": 1,
  };
  var RE = /^https?:\/\/orpita-studio\.web\.app(\/[^#?]*)?([#?].*)?$/,
    tm = 0;
  function fix() {
    tm = 0;
    [].slice
      .call(document.querySelectorAll('a[href*="orpita-studio.web.app"]'))
      .forEach(function (a) {
        var m = RE.exec(a.getAttribute("href") || "");
        if (!m) return;
        var p = m[1] || "/";
        a.setAttribute(
          "href",
          OK[p] ? p + (m[2] || "") : "/en/under-construction/",
        );
      });
  }
  function sched() {
    if (!tm) tm = setTimeout(fix, 60);
  }
  fix();
  new MutationObserver(sched).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();
