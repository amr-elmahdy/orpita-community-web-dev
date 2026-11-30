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
(function () {
  function hyd(e) {
    for (var k in e) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  var L = "en";
  function foot() {
    var f = document.querySelector("footer");
    if (!f) return true;
    if (f.querySelector(".orp-foot")) return true;
    if (!hyd(f)) return false;
    var sp = f.querySelectorAll(".wrap>span");
    if (sp.length < 2) return false;
    f.appendChild(window.__orpBuildFoot(L, sp[0].textContent));
    f.classList.add("orp-footed");
    return true;
  }
  function word() {
    var n = document.querySelector("nav");
    if (!n) return true;
    if (n.querySelector(".orp-word")) return true;
    if (!hyd(n)) return false;
    var img = n.querySelector("img");
    if (!img) return false;
    var w = document.createElement("span");
    w.className = "orp-word";
    w.setAttribute("aria-hidden", "true");
    w.textContent = "Orpita Community";
    (img.closest("a") || img).insertAdjacentElement("afterend", w);
    return true;
  }
  var n = 0,
    iv = setInterval(function () {
      n++;
      var a = foot(),
        b = word();
      if ((a && b) || n > 75) clearInterval(iv);
    }, 200);
})();
(function () {
  function hyd(e) {
    for (var k in e) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  var UC = "/en/under-construction/",
    B = "/en/";
  var G = [
    { k: "gm", t: "Games", l: B + "games/" },
    { k: "nw", t: "News", l: B + "news/" },
    {
      k: "cm",
      t: "Community",
      i: [
        ["Seasons", B + "seasons/"],
        ["Orpita Game Jam", UC],
        ["Collaboration", UC],
      ],
    },
    { k: "ab", t: "About", l: B + "about/" },
    /* kept for later, hidden from the nav: Resources returns when Presskit and Research exist */
    {
      k: "rs",
      t: "Resources",
      h: 1,
      i: [
        ["Game-dev research", UC],
        ["Presskit", UC],
      ],
    },
    { k: "ct", t: "Connect", h: 1, soc: true, i: [] },
  ].filter(function (g) {
    return !g.h;
  });
  var CH =
    '<svg class="orp-ch" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }
  function socials() {
    var o = [];
    [].slice
      .call(document.querySelectorAll(".orp-foot a.of-ic"))
      .forEach(function (a) {
        var s = a.querySelector("svg");
        o.push({
          h: a.getAttribute("href"),
          t: a.getAttribute("aria-label") || a.title,
          s: s ? s.outerHTML : "",
        });
      });
    return o;
  }
  function items(g, soc, cls) {
    var h = "";
    if (g.soc) {
      soc.forEach(function (x) {
        var ext = /^https?:/.test(x.h);
        h +=
          '<a class="' +
          cls +
          ' orp-soc" href="' +
          esc(x.h) +
          '"' +
          (ext ? ' target="_blank" rel="noopener noreferrer"' : "") +
          ">" +
          x.s +
          "<span>" +
          esc(x.t) +
          "</span></a>";
      });
    } else
      g.i.forEach(function (x) {
        h += '<a class="' + cls + '" href="' + x[1] + '">' + esc(x[0]) + "</a>";
      });
    return h;
  }
  window.__orpBuildNav = function () {
    var nav = document.querySelector("nav");
    if (!nav || nav.querySelector(".orp-nm")) return true;
    var nl = nav.querySelector(".nl"),
      nr = nav.querySelector(".nr");
    if (!nr) return false;
    if (!nl) {
      nl = document.createElement("div");
      nl.className = "nl orp-nl0";
      nl.style.display = "none";
      nr.insertAdjacentElement("beforebegin", nl);
      var jb = nr.querySelector("a.btn");
      if (jb && /^Home/.test(jb.textContent)) {
        jb.setAttribute("href", B + "#join");
        jb.firstChild.textContent = "Join";
      }
    }
    var soc = socials();
    if (!soc.length) return false;
    var nm = document.createElement("div");
    nm.className = "orp-nm";
    var html = "";
    G.forEach(function (g, n) {
      if (g.l) {
        html +=
          '<div class="orp-g" data-g="' +
          g.k +
          '"><a class="orp-tr orp-ln" href="' +
          g.l +
          '">' +
          g.t +
          "</a></div>";
        return;
      }
      html +=
        '<div class="orp-g" data-g="' +
        g.k +
        '"><button type="button" class="orp-tr" aria-expanded="false" aria-controls="orp-dd-' +
        g.k +
        '">' +
        g.t +
        CH +
        '</button><div class="orp-dd" id="orp-dd-' +
        g.k +
        '" role="group" aria-label="' +
        g.t +
        '">' +
        items(g, soc, "orp-di") +
        "</div></div>";
    });
    nm.innerHTML = html;
    nl.insertAdjacentElement("afterend", nm);
    /* phone menu button + sheet */
    var mb = document.createElement("button");
    mb.type = "button";
    mb.className = "orp-mb";
    mb.setAttribute("aria-label", "Menu");
    mb.setAttribute("aria-expanded", "false");
    mb.setAttribute("aria-controls", "orp-sheet");
    mb.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>';
    nr.insertAdjacentElement("beforebegin", mb);
    var sh = document.createElement("div");
    sh.className = "orp-sheet";
    sh.id = "orp-sheet";
    sh.setAttribute("role", "dialog");
    sh.setAttribute("aria-modal", "true");
    sh.setAttribute("aria-label", "Menu");
    var sj =
      '<div class="orp-sh-top"><span class="orp-sh-name">Orpita Community</span><button type="button" class="orp-sh-x" aria-label="Close menu"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="orp-sh-body">';
    G.forEach(function (g) {
      if (g.l) {
        sj += '<a class="orp-sat orp-sln" href="' + g.l + '">' + g.t + "</a>";
        return;
      }
      sj +=
        '<div class="orp-sa" data-g="' +
        g.k +
        '"><button type="button" class="orp-sat" aria-expanded="false" aria-controls="orp-sp-' +
        g.k +
        '">' +
        g.t +
        CH +
        '</button><div class="orp-sap" id="orp-sp-' +
        g.k +
        '" role="region" aria-label="' +
        g.t +
        '"><div class="orp-sapi' +
        (g.soc ? " orp-sg" : "") +
        '">' +
        items(g, soc, "orp-si") +
        "</div></div></div>";
    });
    sh.innerHTML =
      sj +
      '</div><div class="orp-sh-foot"><a class="orp-sh-join" href="' +
      B +
      '#join">Join Orpita<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a></div>';
    document.body.appendChild(sh);
    var open = null,
      tOpen = 0,
      tClose = 0,
      fine = matchMedia("(hover:hover) and (pointer:fine)");
    function setG(g, on) {
      var b = g.querySelector(".orp-tr");
      if (on) g.setAttribute("data-open", "");
      else g.removeAttribute("data-open");
      b.setAttribute("aria-expanded", on ? "true" : "false");
    }
    function openG(g) {
      clearTimeout(tClose);
      if (open && open !== g) setG(open, false);
      setG(g, true);
      open = g;
    }
    function closeG(ret) {
      if (!open) return;
      var g = open;
      setG(g, false);
      open = null;
      if (ret) g.querySelector(".orp-tr").focus();
    }
    [].slice.call(nm.querySelectorAll(".orp-g")).forEach(function (g) {
      var b = g.querySelector(".orp-tr");
      if (g.querySelector(".orp-ln")) return;
      b.addEventListener("click", function () {
        if (g === open) closeG(false);
        else openG(g);
      });
      g.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "touch" || !fine.matches) return;
        clearTimeout(tClose);
        clearTimeout(tOpen);
        tOpen = setTimeout(function () {
          openG(g);
        }, 90);
      });
      g.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "touch" || !fine.matches) return;
        clearTimeout(tOpen);
        tClose = setTimeout(function () {
          if (open === g) closeG(false);
        }, 220);
      });
      g.addEventListener("focusout", function (e) {
        if (!g.contains(e.relatedTarget) && open === g) closeG(false);
      });
      g.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && open === g) {
          e.stopPropagation();
          closeG(true);
        }
      });
    });
    document.addEventListener("pointerdown", function (e) {
      if (open && !open.contains(e.target)) closeG(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") {
        if (open) closeG(true);
        else if (sh.classList.contains("on")) closeS();
      }
    });
    var lastF = null;
    function openS() {
      lastF = document.activeElement;
      sh.classList.add("on");
      document.documentElement.classList.add("orp-sh-lock");
      mb.setAttribute("aria-expanded", "true");
      setTimeout(function () {
        var x = sh.querySelector(".orp-sh-x");
        x && x.focus();
      }, 30);
    }
    function closeS() {
      sh.classList.remove("on");
      document.documentElement.classList.remove("orp-sh-lock");
      mb.setAttribute("aria-expanded", "false");
      if (lastF && lastF.focus) lastF.focus();
    }
    mb.addEventListener("click", function () {
      sh.classList.contains("on") ? closeS() : openS();
    });
    sh.querySelector(".orp-sh-x").addEventListener("click", closeS);
    sh.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeS();
    });
    sh.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var f = [].slice
        .call(sh.querySelectorAll("button,a[href]"))
        .filter(function (x) {
          return x.offsetParent !== null;
        });
      if (!f.length) return;
      var a = f[0],
        z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    });
    [].slice.call(sh.querySelectorAll(".orp-sat")).forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.parentNode,
          on = !a.hasAttribute("data-open");
        [].slice.call(sh.querySelectorAll(".orp-sa")).forEach(function (o) {
          o.removeAttribute("data-open");
          o.querySelector(".orp-sat").setAttribute("aria-expanded", "false");
        });
        if (on) {
          a.setAttribute("data-open", "");
          b.setAttribute("aria-expanded", "true");
        }
      });
    });
    matchMedia("(min-width:760px)").addEventListener("change", function (m) {
      if (m.matches && sh.classList.contains("on")) closeS();
    });
    /* scroll-spy dot on Explore (reuses the original spy class on the hidden links) */
    var ex = nm.querySelector("[data-g=gm] .orp-tr"),
      tk = 0;
    function spy() {
      tk = 0;
      var on = !!nav.querySelector('.nl a[href="#games"].orp-on');
      ex.classList.toggle("orp-on", on);
    }
    addEventListener(
      "scroll",
      function () {
        if (!tk) tk = requestAnimationFrame(spy);
      },
      { passive: true },
    );
    spy();
    return true;
  };
  var ho =
    document.querySelector(".hero9") || document.querySelector(".orp-uc");
  if (document.querySelector("main") && !document.querySelector(".orp-uc")) {
    var n = 0,
      iv = setInterval(function () {
        n++;
        var nav = document.querySelector("nav"),
          ok = false;
        try {
          ok =
            nav &&
            hyd(nav) &&
            document.querySelector(".orp-foot") &&
            window.__orpBuildNav();
        } catch (e) {}
        if (ok || n > 100) clearInterval(iv);
      }, 200);
  }
})();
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
    "/en/news/gmtk-game-jam-2025/": 1,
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
