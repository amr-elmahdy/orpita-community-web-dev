/**
 * How-we-work tabs: keeps a ghost copy of the outgoing panel in place for one frame so the
 * height change animates instead of jumping. Skipped on phones and with reduced motion.
 */
(function () {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  let busy = false;

  function hook(): void {
    const section = document.querySelector<HTMLElement>(".workflow");
    if (!section) {
      setTimeout(hook, 300);
      return;
    }
    section.addEventListener(
      "click",
      (event) => {
        const target = event.target as Element | null;
        const tab = target?.closest?.(".work-tab") ?? null;
        if (
          !tab ||
          busy ||
          window.innerWidth < 760 ||
          reduced.matches ||
          tab.getAttribute("aria-expanded") === "true"
        )
          return;
        const panel = section.querySelector<HTMLElement>(".work-panel:not([hidden])");
        if (!panel) return;
        const sectionBox = section.getBoundingClientRect();
        const panelBox = panel.getBoundingClientRect();
        const ghost = panel.cloneNode(true) as HTMLElement;
        ghost.removeAttribute("id");
        ghost.setAttribute("aria-hidden", "true");
        ghost.classList.add("orp-ghost");
        ghost.style.cssText =
          "position:absolute;left:" +
          (panelBox.left - sectionBox.left) +
          "px;top:" +
          (panelBox.top - sectionBox.top) +
          "px;width:" +
          panelBox.width +
          "px;height:" +
          panelBox.height +
          "px;margin:0;pointer-events:none;z-index:3";
        section.appendChild(ghost);
        const ghostBox = ghost.getBoundingClientRect();
        ghost.style.left = parseFloat(ghost.style.left) + panelBox.left - ghostBox.left + "px";
        ghost.style.top = parseFloat(ghost.style.top) + panelBox.top - ghostBox.top + "px";
        busy = true;
        setTimeout(() => {
          ghost.remove();
          busy = false;
        }, 200);
      },
      true,
    );
  }

  hook();
})();
