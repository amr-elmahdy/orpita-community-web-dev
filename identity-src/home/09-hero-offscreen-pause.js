(function () {
  function go() {
    var h = document.querySelector(".hero9");
    if (!h || !window.IntersectionObserver) return setTimeout(go, 400);
    new IntersectionObserver(
      function (es) {
        var on = es[0].isIntersecting;
        document.documentElement.classList.toggle("orp-hero-off", !on);
        var st = document.getElementById("orp-hoff");
        if (!on && !st) {
          st = document.createElement("style");
          st.id = "orp-hoff";
          st.textContent =
            "#hero10-wave,#hero12-mascots{display:none!important}";
          document.head.appendChild(st);
        } else if (on && st) st.remove();
        if (on)
          setTimeout(function () {
            window.dispatchEvent(new Event("resize"));
          }, 60);
      },
      { rootMargin: "0px" },
    ).observe(h);
  }
  go();
})();