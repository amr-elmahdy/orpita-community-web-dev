/**
 * Home hero: stops the WebGL wave and the mascot renderer while the hero is off screen,
 * and asks the renderers to resize when it comes back.
 */
(function () {
  function start(): void {
    const hero = document.querySelector<HTMLElement>(".hero9");
    if (!hero || !window.IntersectionObserver) {
      setTimeout(start, 400);
      return;
    }
    new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first) return;
        const onScreen = first.isIntersecting;
        /* The stylesheet already hides the wave and the mascots under this class. */
        document.documentElement.classList.toggle("orp-hero-off", !onScreen);
        if (onScreen) setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
      },
      { rootMargin: "0px" },
    ).observe(hero);
  }
  start();
})();
