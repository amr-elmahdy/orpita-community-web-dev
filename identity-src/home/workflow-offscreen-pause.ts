/** How-we-work section: pauses its motion while the section is off screen. */
(function () {
  function start(): void {
    const section = document.querySelector<HTMLElement>(".workflow");
    if (!section || !window.IntersectionObserver) {
      setTimeout(start, 500);
      return;
    }
    new IntersectionObserver(
      (entries) => {
        document.documentElement.classList.toggle("orp-wf-off", !entries[0].isIntersecting);
      },
      { rootMargin: "80px" },
    ).observe(section);
  }
  setTimeout(start, 1500);
})();
