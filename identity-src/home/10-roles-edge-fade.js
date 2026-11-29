(function () {
  function u() {
    var c = document.querySelector("#join .orp-roles");
    if (!c) return;
    var o = c.scrollWidth > c.clientWidth + 2,
      e = c.scrollLeft + c.clientWidth >= c.scrollWidth - 2;
    c.classList.toggle("orp-fade", o && !e);
  }
  document.addEventListener("scroll", u, true);
  window.addEventListener("resize", u);
  var n = 0,
    iv = setInterval(function () {
      u();
      if (++n > 12) clearInterval(iv);
    }, 500);
})();