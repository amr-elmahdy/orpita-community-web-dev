window.__orpBuildFoot = function (L, copy) {
  var AR = false,
    B = "/" + L + "/",
    UC = "/en/under-construction/";
  var I = {
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    ig: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    itch: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
    gh: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    li: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  };
  function ic(k) {
    return (
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      I[k] +
      "</svg>"
    );
  }
  function a(h, t, x) {
    return '<a href="' + h + '"' + (x || "") + ">" + t + "</a>";
  }
  function s(h, t, k, ext) {
    return (
      '<a class="of-soc" href="' +
      h +
      '"' +
      (ext ? ' target="_blank" rel="noopener noreferrer"' : "") +
      ">" +
      ic(k) +
      "<span>" +
      t +
      "</span></a>"
    );
  }
  var T = {
    ex: "Explore",
    cm: "Community",
    rs: "Resources",
    ct: "Connect",
    games: "Games",
    news: "News",
    story: "Our Story",
    about: "About",
    join: "Join Orpita",
    seasons: "Seasons",
    collab: "Collaboration",
    jam: "Orpita Game Jam",
    res: "Game-dev research",
    press: "Presskit",
    mail: "Email",
    top: "Back to top",
    tag: "A community for game makers",
    name: "Orpita Community",
  };
  var el = document.createElement("div");
  el.className = "orp-foot";
  el.innerHTML =
    '<div class="of-top"><div class="of-brand"><img src="/images/orpita.webp" alt="Orpita"><b>' +
    T.name +
    "</b><p>" +
    T.tag +
    "</p>" +
    '<div class="of-icons">' +
    '<a class="of-ic" href="mailto:orpitastudios@gmail.com" aria-label="Email" title="Email">' +
    ic("mail") +
    "</a>" +
    '<a class="of-ic" href="https://www.facebook.com/OrpitaCommunity" target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook">' +
    ic("fb") +
    "</a>" +
    '<a class="of-ic" href="https://www.instagram.com/orpita_community/" target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram">' +
    ic("ig") +
    "</a>" +
    '<a class="of-ic" href="https://www.linkedin.com/company/orpita-community/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn">' +
    ic("li") +
    "</a>" +
    '<a class="of-ic" href="https://www.youtube.com/@orpita-community" target="_blank" rel="noopener noreferrer" aria-label="YouTube" title="YouTube">' +
    ic("yt") +
    "</a>" +
    '<a class="of-ic" href="https://orpita-community.itch.io/" target="_blank" rel="noopener noreferrer" aria-label="itch.io" title="itch.io">' +
    ic("itch") +
    "</a>" +
    '<a class="of-ic" href="https://github.com/Orpita-Community" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub">' +
    ic("gh") +
    "</a>" +
    "</div>" +
    "</div>" +
    '<div class="of-col"><h4>' +
    T.ex +
    "</h4>" +
    a(B + "games/", T.games) +
    a(B + "news/", T.news) +
    a(B + "#story", T.story) +
    a(B + "about/", T.about) +
    "</div>" +
    '<div class="of-col"><h4>' +
    T.cm +
    "</h4>" +
    a(B + "join/", T.join) +
    a(B + "seasons/", T.seasons) +
    a(UC, T.collab) +
    a(UC, T.jam) +
    "</div>" +
    '<div class="of-col"><h4>' +
    T.rs +
    "</h4>" +
    a(UC, T.res) +
    a(UC, T.press) +
    a("/en/privacy/", "Privacy") +
    "</div>" +
    "</div>" +
    '<div class="of-bot"><span></span><a href="#top" class="of-up"></a></div>';
  el.querySelector(".of-bot span").textContent = copy || "© " + T.name;
  var up = el.querySelector(".of-up");
  up.textContent = T.top;
  up.addEventListener("click", function (e) {
    e.preventDefault();
    window.scrollTo({
      top: 0,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "auto"
        : "smooth",
    });
  });
  return el;
};