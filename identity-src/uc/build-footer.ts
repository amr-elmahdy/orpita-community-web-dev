/** Under-construction page: adds the shared footer to the bar the page already renders. */
(function () {
  const footer = document.querySelector("footer");
  if (!footer) return;
  /* The page renders the footer itself now, so there is nothing to add. */
  if (footer.querySelector(".orp-foot")) return;
  footer.appendChild(window.__orpBuildFoot("en"));
})();
