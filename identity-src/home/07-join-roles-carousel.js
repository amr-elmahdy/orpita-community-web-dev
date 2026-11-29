(function () {
  function hyd(e) {
    for (var k in e) if (k.indexOf("__reactFiber") === 0) return true;
    return false;
  }
  function b() {
    var a = document.querySelector("#join .closing-path:first-child");
    if (!a || a.querySelector(".orp-roles")) return true;
    if (!hyd(a)) return false;
    var rs = document.querySelectorAll(".join-roles .role");
    if (!rs.length) return false;
    var w = document.createElement("div");
    w.className = "orp-roles";
    w.setAttribute("aria-hidden", "true");
    rs.forEach(function (r) {
      var ic = r.querySelector(".role-icon"),
        lb = r.querySelector(".role-label");
      if (!ic || !lb) return;
      var s = document.createElement("span");
      s.className = "orp-role";
      s.appendChild(ic.querySelector("svg").cloneNode(true));
      var t = document.createElement("b");
      t.textContent = lb.textContent.replace(/\s*\(.*\)\s*$/, "");
      s.appendChild(t);
      w.appendChild(s);
    });
    var btn = a.querySelector(".btn");
    a.insertBefore(w, btn);
    return true;
  }
  var n = 0,
    iv = setInterval(function () {
      n++;
      if (b() || n > 75) clearInterval(iv);
    }, 200);
})();