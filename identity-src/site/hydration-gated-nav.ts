/**
 * Inner pages: adds the wordmark to the navigation and the shared footer once React has
 * rendered them, then stops looking.
 */
(function () {
  /** True once React has taken over the element, so it is safe to add to it. */
  function hydrated(el: Element): boolean {
    for (const key in el) if (key.indexOf("__reactFiber") === 0) return true;
    return false;
  }

  function footer(): boolean {
    const foot = document.querySelector("footer");
    if (!foot) return true;
    if (foot.querySelector(".orp-foot")) return true;
    if (!hydrated(foot)) return false;
    const lines = foot.querySelectorAll(".wrap>span");
    if (lines.length < 2) return false;
    foot.appendChild(window.__orpBuildFoot("en", lines[0].textContent ?? undefined));
    foot.classList.add("orp-footed");
    return true;
  }

  function wordmark(): boolean {
    const nav = document.querySelector("nav");
    if (!nav) return true;
    if (nav.querySelector(".orp-word")) return true;
    if (!hydrated(nav)) return false;
    const logo = nav.querySelector("img");
    if (!logo) return false;
    const word = document.createElement("span");
    word.className = "orp-word";
    word.setAttribute("aria-hidden", "true");
    word.textContent = "Orpita Community";
    (logo.closest("a") || logo).insertAdjacentElement("afterend", word);
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    const footDone = footer();
    const wordDone = wordmark();
    if ((footDone && wordDone) || tries > 75) clearInterval(timer);
  }, 200);
})();
