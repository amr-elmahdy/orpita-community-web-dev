(function () {
  var R = 23,
    r = 16,
    cur = null,
    raf = 0,
    RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)");
  function f(n) {
    return Math.round(n * 100) / 100;
  }
  function clamp(x) {
    return x < 0 ? 0 : x > 1 ? 1 : x;
  }
  function build(W, H, c, t, b) {
    var kt = clamp(t / (R + r)),
      kb = clamp((H - b) / (R + r)),
      Rt = R * kt,
      rt = r * kt,
      Rb = R * kb,
      rb = r * kb;
    var d =
      "M " +
      f(c + Rt) +
      ",0 H " +
      f(W - R) +
      " A " +
      R +
      " " +
      R +
      " 0 0 1 " +
      W +
      "," +
      R +
      " V " +
      f(H - R) +
      " A " +
      R +
      " " +
      R +
      " 0 0 1 " +
      f(W - R) +
      "," +
      H +
      " H " +
      f(c + Rb) +
      " A " +
      f(Rb) +
      " " +
      f(Rb) +
      " 0 0 1 " +
      c +
      "," +
      f(H - Rb) +
      " V " +
      f(b + rb) +
      " A " +
      f(rb) +
      " " +
      f(rb) +
      " 0 0 0 " +
      f(c - rb) +
      "," +
      f(b) +
      " H " +
      R +
      " A " +
      R +
      " " +
      R +
      " 0 0 1 0," +
      f(b - R) +
      " V " +
      f(t + R) +
      " A " +
      R +
      " " +
      R +
      " 0 0 1 " +
      R +
      "," +
      f(t) +
      " H " +
      f(c - rt) +
      " A " +
      f(rt) +
      " " +
      f(rt) +
      " 0 0 0 " +
      c +
      "," +
      f(t - rt) +
      " V " +
      f(Rt) +
      " A " +
      f(Rt) +
      " " +
      f(Rt) +
      " 0 0 1 " +
      f(c + Rt) +
      ",0 Z";
    return d;
  }
  function set(w, g) {
    w.style.setProperty(
      "--shape",
      'path("' + build(g.W, g.H, g.c, g.t, g.b) + '")',
    );
  }
  function ease(x) {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }
  function upd() {
    var w = document.querySelector(".workflow");
    if (!w) return;
    var a = w.querySelector('.work-tab[aria-expanded="true"]');
    if (!a || window.innerWidth < 760) {
      w.style.removeProperty("--shape");
      cur = null;
      return;
    }
    var wr = w.getBoundingClientRect(),
      ar = a.getBoundingClientRect();
    var g = {
      W: wr.width,
      H: wr.height,
      t: ar.top - wr.top,
      b: ar.bottom - wr.top,
      c: ar.right - wr.left,
    };
    if (g.W < g.c + 2 * R || g.H <= 0) return;
    if (g.t <= 1) g.t = 0;
    if (g.b >= g.H - 1) g.b = g.H;
    if (
      !cur ||
      (RM && RM.matches) ||
      Math.abs(cur.W - g.W) > 1 ||
      Math.abs(cur.H - g.H) > 1 ||
      Math.abs(cur.c - g.c) > 1
    ) {
      cancelAnimationFrame(raf);
      cur = g;
      set(w, g);
      return;
    }
    if (Math.abs(cur.t - g.t) < 0.5 && Math.abs(cur.b - g.b) < 0.5) {
      cur = g;
      set(w, g);
      return;
    }
    cancelAnimationFrame(raf);
    var from = { t: cur.t, b: cur.b },
      st = performance.now(),
      D = 480;
    (function step(n) {
      var p = clamp((n - st) / D),
        e = ease(p);
      cur = {
        W: g.W,
        H: g.H,
        c: g.c,
        t: from.t + (g.t - from.t) * e,
        b: from.b + (g.b - from.b) * e,
      };
      set(w, cur);
      if (p < 1) raf = requestAnimationFrame(step);
      else {
        cur = g;
        set(w, g);
      }
    })(st);
  }
  function phone() {
    return window.innerWidth < 760;
  }
  var openH = new WeakMap();
  function snap() {
    document
      .querySelectorAll(".work-panel:not([hidden])")
      .forEach(function (p) {
        openH.set(p, p.getBoundingClientRect().height);
      });
  }
  function expand(p) {
    if ((RM && RM.matches) || !phone()) return;
    var h = p.scrollHeight;
    p.style.overflow = "hidden";
    p.style.height = "0px";
    p.style.minHeight = "0px";
    p.style.opacity = "0";
    void p.offsetHeight;
    p.style.transition = "height .38s cubic-bezier(.4,0,.2,1),opacity .3s ease";
    p.style.height = h + "px";
    p.style.opacity = "1";
    setTimeout(function () {
      ["overflow", "height", "minHeight", "opacity", "transition"].forEach(
        function (k) {
          p.style[k] = "";
        },
      );
    }, 420);
  }
  function collapse(p) {
    var h = openH.get(p);
    if ((RM && RM.matches) || !phone() || !h) return;
    var ph = p.closest(".work-phase");
    var tab = ph && ph.querySelector(".work-tab");
    p._orpBusy = true;
    p.removeAttribute("hidden");
    p.style.overflow = "hidden";
    p.style.minHeight = "0px";
    p.style.height = h + "px";
    void p.offsetHeight;
    p.style.transition = "height .38s cubic-bezier(.4,0,.2,1),opacity .3s ease";
    p.style.height = "0px";
    p.style.opacity = "0";
    setTimeout(function () {
      ["overflow", "height", "minHeight", "opacity", "transition"].forEach(
        function (k) {
          p.style[k] = "";
        },
      );
      if (tab && tab.getAttribute("aria-expanded") !== "true")
        p.setAttribute("hidden", "");
    }, 400);
    setTimeout(function () {
      p._orpBusy = false;
    }, 480);
  }
  function init() {
    var w = document.querySelector(".workflow");
    if (!w) {
      return setTimeout(init, 300);
    }
    upd();
    w.addEventListener(
      "click",
      function (e) {
        if (e.target.closest && e.target.closest(".work-tab")) snap();
      },
      true,
    );
    new MutationObserver(function (ms) {
      var ph = 0;
      ms.forEach(function (m) {
        if (
          m.attributeName === "hidden" &&
          m.target.classList &&
          m.target.classList.contains("work-panel")
        ) {
          if (m.target.hasAttribute("hidden")) {
            if (!m.target._orpBusy) collapse(m.target);
          } else if (!m.target._orpBusy) expand(m.target);
        } else ph = 1;
      });
      upd();
    }).observe(w, {
      attributes: true,
      subtree: true,
      attributeFilter: ["aria-expanded", "class", "hidden"],
    });
    if (window.ResizeObserver) new ResizeObserver(upd).observe(w);
    window.addEventListener("resize", upd);
    if (window.visualViewport) visualViewport.addEventListener("resize", upd);
    window.addEventListener("orientationchange", upd);
    setTimeout(upd, 500);
    setTimeout(upd, 1500);
    setInterval(upd, 700);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();
})();