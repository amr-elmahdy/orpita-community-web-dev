/** Publishes the home hero height as --orp-hh, which the background grid fades in below. */
(function () {
  function start(): void {
    const hero = document.querySelector<HTMLElement>(".hero9");
    if (!hero) {
      setTimeout(start, 400);
      return;
    }
    const element = hero;
    function publish(): void {
      // The hero's own height, never its viewport offset: adding scrollY gave a different value
      // whenever this ran while the page was already scrolled, which moved the grid's fade-in point.
      document.documentElement.style.setProperty("--orp-hh", Math.round(element.offsetHeight) + "px");
    }
    publish();
    // Recompute once the layout has settled: fonts, images and the hero's own animations can all
    // change the hero's height after the first paint.
    requestAnimationFrame(publish);
    window.addEventListener("load", publish);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(publish);
    if (window.ResizeObserver) new ResizeObserver(publish).observe(element);
    window.addEventListener("resize", publish);
  }
  start();
})();
