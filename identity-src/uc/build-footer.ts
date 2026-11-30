/** Under-construction page: replaces the server footer with the shared one. */
(function () {
  const footer = document.querySelector("footer");
  if (!footer) return;
  footer.appendChild(window.__orpBuildFoot("en"));
})();
