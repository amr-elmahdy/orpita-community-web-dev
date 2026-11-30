/**
 * Join section: copies the role icons and labels into one horizontal rail above the button,
 * replacing the stacked list with a phone-friendly carousel.
 */
(function () {
  /** True once React has taken over the element, so the copy is not overwritten. */
  function hydrated(el: Element): boolean {
    for (const key in el) if (key.indexOf("__reactFiber") === 0) return true;
    return false;
  }

  function build(): boolean {
    const card = document.querySelector<HTMLElement>("#join .closing-path:first-child");
    if (!card || card.querySelector(".orp-roles")) return true;
    if (!hydrated(card)) return false;
    const roles = document.querySelectorAll<HTMLElement>(".join-roles .role");
    if (!roles.length) return false;
    const rail = document.createElement("div");
    rail.className = "orp-roles";
    rail.setAttribute("aria-hidden", "true");
    roles.forEach((role) => {
      const icon = role.querySelector(".role-icon");
      const label = role.querySelector(".role-label");
      const svg = icon?.querySelector("svg");
      if (!label || !svg) return;
      const item = document.createElement("span");
      item.className = "orp-role";
      item.appendChild(svg.cloneNode(true));
      const text = document.createElement("b");
      text.textContent = (label.textContent ?? "").replace(/\s*\(.*\)\s*$/, "");
      item.appendChild(text);
      rail.appendChild(item);
    });
    const button = card.querySelector(".btn");
    card.insertBefore(rail, button);
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    if (build() || tries > 75) clearInterval(timer);
  }, 200);
})();
