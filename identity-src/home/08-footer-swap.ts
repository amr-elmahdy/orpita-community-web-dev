/**
 * Home page: swaps in the shared footer and the navigation wordmark once React has rendered
 * them, then adds the moving pill behind the nav links and keeps it on the section in view.
 */
(function () {
  /** True once React has taken over the element, so it is safe to add to it. */
  function hydrated(el: Element): boolean {
    for (const key in el) if (key.indexOf("__reactFiber") === 0) return true;
    return false;
  }

  const locale = location.pathname.indexOf("/ar") === 0 ? "ar" : "en";

  function footer(): boolean {
    const foot = document.querySelector("footer");
    if (!foot) return true;
    if (foot.querySelector(".orp-foot")) return true;
    if (!hydrated(foot)) return false;
    const lines = foot.querySelectorAll(".wrap>span");
    if (lines.length < 2) return false;
    foot.appendChild(window.__orpBuildFoot(locale, lines[0].textContent ?? undefined));
    foot.classList.add("orp-footed");
    return true;
  }

  function nav(): boolean {
    const bar = document.querySelector("nav");
    if (!bar) return true;
    if (bar.querySelector(".orp-word")) return true;
    if (!hydrated(bar)) return false;
    const logo = bar.querySelector("img");
    const links = bar.querySelector(".nl");
    if (!logo || !links) return false;

    const word = document.createElement("span");
    word.className = "orp-word";
    word.setAttribute("aria-hidden", "true");
    word.textContent = "Orpita Community";
    logo.insertAdjacentElement("afterend", word);

    const pill = document.createElement("i");
    pill.className = "orp-pill";
    pill.setAttribute("aria-hidden", "true");
    links.insertBefore(pill, links.firstChild);
    (links as HTMLElement).style.position = "relative";

    const items = Array.from(links.querySelectorAll<HTMLElement>("a"));
    let active: HTMLElement | null = null;
    let hovered: HTMLElement | null = null;

    function moveTo(link: HTMLElement | null): void {
      if (!link) {
        pill.style.opacity = "0";
        return;
      }
      pill.style.opacity = "1";
      pill.style.width = link.offsetWidth + "px";
      pill.style.transform = "translateX(" + link.offsetLeft + "px)";
    }

    function show(): void {
      moveTo(hovered || active);
    }

    items.forEach((link) => {
      link.addEventListener("mouseenter", () => {
        hovered = link;
        show();
      });
      link.addEventListener("mouseleave", () => {
        hovered = null;
        show();
      });
      link.addEventListener("focus", () => {
        hovered = link;
        show();
      });
      link.addEventListener("blur", () => {
        hovered = null;
        show();
      });
    });

    /** Marks the link whose section crosses the upper part of the screen. */
    function spy(): void {
      let best: HTMLElement | null = null;
      const line = innerHeight * 0.4;
      items.forEach((link) => {
        const id = (link.getAttribute("href") || "").replace("#", "");
        const section = id ? document.getElementById(id) : null;
        if (!section) return;
        const box = section.getBoundingClientRect();
        if (box.top <= line && box.bottom > line) best = link;
      });
      if (best !== active) {
        active = best;
        items.forEach((link) => {
          link.classList.toggle("orp-on", link === active);
        });
        show();
      }
    }

    window.addEventListener("scroll", spy, { passive: true });
    window.addEventListener("resize", show);
    spy();
    return true;
  }

  let tries = 0;
  const timer = setInterval(() => {
    tries += 1;
    const footDone = footer();
    const navDone = nav();
    if ((footDone && navDone) || tries > 75) clearInterval(timer);
  }, 200);
})();
