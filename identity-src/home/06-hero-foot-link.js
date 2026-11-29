(function () {
  function f() {
    var e = document.querySelector(".hero9 .h9-foot");
    if (e) {
      e.setAttribute("tabindex", "-1");
      e.setAttribute("aria-hidden", "true");
    }
  }
  f();
  setTimeout(f, 800);
  setTimeout(f, 2500);
})();