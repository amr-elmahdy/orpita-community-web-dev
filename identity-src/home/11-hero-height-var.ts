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
      document.documentElement.style.setProperty(
        "--orp-hh",
        Math.round(element.getBoundingClientRect().height + scrollY) + "px",
      );
    }
    publish();
    if (window.ResizeObserver) new ResizeObserver(publish).observe(element);
    window.addEventListener("resize", publish);
  }
  start();
})();
