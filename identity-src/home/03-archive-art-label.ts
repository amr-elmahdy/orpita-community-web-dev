/** Labels the story-section artwork so screen readers do not announce it as an unnamed image. */
(function () {
  function fix(): void {
    document.querySelectorAll<HTMLElement>(".archive-art").forEach((art) => {
      art.setAttribute("aria-label", "Orpita logo");
    });
  }
  fix();
  setTimeout(fix, 800);
  setTimeout(fix, 2500);
})();
