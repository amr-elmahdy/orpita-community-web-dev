/** Takes the hero foot link out of the tab order and the accessibility tree. */
(function () {
  function fix(): void {
    const foot = document.querySelector<HTMLElement>(".hero9 .h9-foot");
    if (!foot) return;
    foot.setAttribute("tabindex", "-1");
    foot.setAttribute("aria-hidden", "true");
  }
  fix();
  setTimeout(fix, 800);
  setTimeout(fix, 2500);
})();
