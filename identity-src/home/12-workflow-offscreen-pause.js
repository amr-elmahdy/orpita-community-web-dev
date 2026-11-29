(function () {
  function go() {
    var w = document.querySelector(".workflow");
    if (!w || !window.IntersectionObserver) return setTimeout(go, 500);
    new IntersectionObserver(
      function (es) {
        document.documentElement.classList.toggle(
          "orp-wf-off",
          !es[0].isIntersecting,
        );
      },
      { rootMargin: "80px" },
    ).observe(w);
  }
  setTimeout(go, 1500);
})();