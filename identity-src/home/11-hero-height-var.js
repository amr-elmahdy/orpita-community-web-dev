(function () {
  function go() {
    var h = document.querySelector(".hero9");
    if (!h) return setTimeout(go, 400);
    function s() {
      document.documentElement.style.setProperty(
        "--orp-hh",
        Math.round(
          h.getBoundingClientRect().height +
            scrollY +
            h.getBoundingClientRect().top * 0,
        ) + "px",
      );
    }
    s();
    if (window.ResizeObserver) new ResizeObserver(s).observe(h);
    window.addEventListener("resize", s);
  }
  go();
})();