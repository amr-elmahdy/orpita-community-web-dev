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