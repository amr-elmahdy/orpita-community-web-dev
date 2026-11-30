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
        const onScreen = entries[0].isIntersecting;
        document.documentElement.classList.toggle("orp-hero-off", !onScreen);
        let paused = document.getElementById("orp-hoff");
        if (!onScreen && !paused) {
          paused = document.createElement("style");
          paused.id = "orp-hoff";
          paused.textContent = "#hero10-wave,#hero12-mascots{display:none!important}";
          document.head.appendChild(paused);
        } else if (onScreen && paused) paused.remove();
        if (onScreen) setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
      },
      { rootMargin: "0px" },
    ).observe(hero);
  }
  start();
})();
