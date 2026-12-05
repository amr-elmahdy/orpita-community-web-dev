/** Join section: fades the right edge of the roles rail only while it has more to scroll. */
(function () {
  function update(): void {
    const rail = document.querySelector<HTMLElement>("#join .orp-roles");
    if (!rail) return;
    const scrollable = rail.scrollWidth > rail.clientWidth + 2;
    const atEnd = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 2;
    rail.classList.toggle("orp-fade", scrollable && !atEnd);
  }
  document.addEventListener("scroll", update, true);
  window.addEventListener("resize", update);
  let ticks = 0;
  const timer = setInterval(() => {
    update();
    ticks += 1;
    if (ticks > 12) clearInterval(timer);
  }, 500);
})();
