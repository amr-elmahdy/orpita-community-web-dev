(function () {
  var d = 0;
  function al() {
    var s = document.querySelector(".timeline-scroll");
    if (!s) {
      return setTimeout(al, 300);
    }
    function go() {
      var sl = s.getBoundingClientRect().left + 6,
        best = null,
        bd = 1e9;
      s.querySelectorAll(".journey-step").forEach(function (c) {
        var x = c.getBoundingClientRect().left - sl;
        if (x < -1 && Math.abs(x) < bd) {
          bd = Math.abs(x);
          best = x;
        } else if (x >= -1 && x < bd && best === null) {
        }
      });
      var near = null,
        nd = 1e9;
      s.querySelectorAll(".journey-step").forEach(function (c) {
        var x = c.getBoundingClientRect().left - sl;
        if (Math.abs(x) < nd) {
          nd = Math.abs(x);
          near = x;
        }
      });
      if (near !== null && nd < 90 && nd > 0.5) {
        s.scrollLeft += near;
      }
    }
    var t = 0,
      iv = setInterval(function () {
        t++;
        if (s.scrollLeft > 0 && !d) {
          go();
          d = 1;
        }
        if (t > 20) clearInterval(iv);
      }, 300);
  }
  al();
})();