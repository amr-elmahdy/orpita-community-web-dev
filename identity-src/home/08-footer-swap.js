(function () {
  function hyd(e) {
    for (var k in e) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  var AR = location.pathname.indexOf("/ar") === 0,
    L = AR ? "ar" : "en";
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
  function nav() {
    var n = document.querySelector("nav");
    if (!n) return true;
    if (n.querySelector(".orp-word")) return true;
    if (!hyd(n)) return false;
    var img = n.querySelector("img"),
      nl = n.querySelector(".nl");
    if (!img || !nl) return false;
    var w = document.createElement("span");
    w.className = "orp-word";
    w.setAttribute("aria-hidden", "true");
    w.textContent = "Orpita Community";
    img.insertAdjacentElement("afterend", w);
    var pill = document.createElement("i");
    pill.className = "orp-pill";
    pill.setAttribute("aria-hidden", "true");
    nl.insertBefore(pill, nl.firstChild);
    nl.style.position = "relative";
    var links = [].slice.call(nl.querySelectorAll("a")),
      act = null,
      hov = null;
    function go(a) {
      if (!a) {
        pill.style.opacity = 0;
        return;
      }
      pill.style.opacity = 1;
      pill.style.width = a.offsetWidth + "px";
      pill.style.transform = "translateX(" + a.offsetLeft + "px)";
    }
    function show() {
      go(hov || act);
    }
    links.forEach(function (a) {
      a.addEventListener("mouseenter", function () {
        hov = a;
        show();
      });
      a.addEventListener("mouseleave", function () {
        hov = null;
        show();
      });
      a.addEventListener("focus", function () {
        hov = a;
        show();
      });
      a.addEventListener("blur", function () {
        hov = null;
        show();
      });
    });
    function spy() {
      var best = null,
        y = innerHeight * 0.4;
      links.forEach(function (a) {
        var id = (a.getAttribute("href") || "").replace("#", ""),
          s = id && document.getElementById(id);
        if (!s) return;
        var r = s.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) best = a;
      });
      if (best !== act) {
        act = best;
        links.forEach(function (a) {
          a.classList.toggle("orp-on", a === act);
        });
        show();
      }
    }
    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", function () {
      show();
    });
    spy();
    return true;
  }
  var n = 0,
    iv = setInterval(function () {
      n++;
      var a = foot(),
        b = nav();
      if ((a && b) || n > 75) clearInterval(iv);
    }, 200);
})();