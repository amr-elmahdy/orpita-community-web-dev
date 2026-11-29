(function () {
  var RM = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)"),
    pass = false;
  function hook() {
    var w = document.querySelector(".workflow");
    if (!w) return setTimeout(hook, 300);
    w.addEventListener(
      "click",
      function (e) {
        var t = e.target.closest && e.target.closest(".work-tab");
        if (
          !t ||
          pass ||
          window.innerWidth < 760 ||
          (RM && RM.matches) ||
          t.getAttribute("aria-expanded") === "true"
        )
          return;
        var p = w.querySelector(".work-panel:not([hidden])");
        if (!p) return;
        var wr = w.getBoundingClientRect(),
          pr = p.getBoundingClientRect(),
          g = p.cloneNode(true);
        g.removeAttribute("id");
        g.setAttribute("aria-hidden", "true");
        g.classList.add("orp-ghost");
        g.style.cssText =
          "position:absolute;left:" +
          (pr.left - wr.left) +
          "px;top:" +
          (pr.top - wr.top) +
          "px;width:" +
          pr.width +
          "px;height:" +
          pr.height +
          "px;margin:0;pointer-events:none;z-index:3";
        w.appendChild(g);
        var gr = g.getBoundingClientRect();
        g.style.left = parseFloat(g.style.left) + pr.left - gr.left + "px";
        g.style.top = parseFloat(g.style.top) + pr.top - gr.top + "px";
        setTimeout(function () {
          g.remove();
        }, 200);
      },
      true,
    );
  }
  hook();
})();