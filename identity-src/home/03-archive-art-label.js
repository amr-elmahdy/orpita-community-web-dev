(function () {
  function fix() {
    document.querySelectorAll(".archive-art").forEach(function (e) {
      e.setAttribute("aria-label", "Orpita logo");
    });
  }
  fix();
  setTimeout(fix, 800);
  setTimeout(fix, 2500);
})();