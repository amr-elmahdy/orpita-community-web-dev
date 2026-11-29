(function () {
  function hyd(e) {
    for (var k in e) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  var L = "en";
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
  function word() {
    var n = document.querySelector("nav");
    if (!n) return true;
    if (n.querySelector(".orp-word")) return true;
    if (!hyd(n)) return false;
    var img = n.querySelector("img");
    if (!img) return false;
    var w = document.createElement("span");
    w.className = "orp-word";
    w.setAttribute("aria-hidden", "true");
    w.textContent = "Orpita Community";
    (img.closest("a") || img).insertAdjacentElement("afterend", w);
    return true;
  }
  var n = 0,
    iv = setInterval(function () {
      n++;
      var a = foot(),
        b = word();
      if ((a && b) || n > 75) clearInterval(iv);
    }, 200);
})();