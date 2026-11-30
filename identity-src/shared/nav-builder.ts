/**
 * The site navigation, built from the server-rendered bar: link groups with dropdowns, the
 * phone menu button and its sheet, keyboard and pointer behaviour, and the scroll-spy dot.
 *
 * Both navigation bundles use this: the home page (shared/nav-menu.ts) and the inner pages
 * (site/nav-menu-inner-pages.ts). The inner pages pass createLinks because some of them
 * render the bar without a link list.
 */
(function () {
  /** One dropdown entry: the label and where it goes. */
  type NavItem = [label: string, href: string];

  /** One top-level navigation group. A group with `href` is a plain link, the rest open a dropdown. */
  interface NavGroup {
    /** Short key used in the data attributes and element ids. */
    k: string;
    /** Label. */
    t: string;
    /** Set on groups that are a plain link. */
    l?: string;
    /** Set on groups that are not shown yet. */
    h?: 1;
    /** Set on the group that lists the social icons. */
    soc?: true;
    /** Dropdown entries. */
    i: NavItem[];
  }

  /** A social icon taken from the footer, reused in the Connect dropdown. */
  interface Social {
    h: string;
    t: string;
    s: string;
  }

  interface BuildOptions {
    /** Create the link list when the page renders the bar without one (inner pages). */
    createLinks?: boolean;
    /** Leave the Arabic pages alone; they keep the server navigation. */
    skipArabic?: boolean;
  }

  const UNDER_CONSTRUCTION = "/en/under-construction/";
  const BASE = "/en/";
  const CHEVRON =
    '<svg class="orp-ch" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';

  const GROUPS: NavGroup[] = (
    [
      { k: "gm", t: "Games", l: BASE + "games/", i: [] },
      { k: "nw", t: "News", l: BASE + "news/", i: [] },
      {
        k: "cm",
        t: "Community",
        i: [
          ["Seasons", BASE + "seasons/"],
          ["Orpita Game Jam", UNDER_CONSTRUCTION],
          ["Collaboration", UNDER_CONSTRUCTION],
        ],
      },
      { k: "ab", t: "About", l: BASE + "about/", i: [] },
      /* kept for later, hidden from the nav: Resources returns when Presskit and Research exist */
      {
        k: "rs",
        t: "Resources",
        h: 1,
        i: [
          ["Game-dev research", UNDER_CONSTRUCTION],
          ["Presskit", UNDER_CONSTRUCTION],
        ],
      },
      { k: "ct", t: "Connect", h: 1, soc: true, i: [] },
    ] as NavGroup[]
  ).filter((group) => !group.h);

  function escapeHtml(value: string): string {
    return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  }

  /** Reads the social icons the footer builder has already rendered. */
  function socials(): Social[] {
    return Array.from(document.querySelectorAll<HTMLAnchorElement>(".orp-foot a.of-ic")).map((link) => {
      const icon = link.querySelector("svg");
      return {
        h: link.getAttribute("href") ?? "",
        t: link.getAttribute("aria-label") || link.title,
        s: icon ? icon.outerHTML : "",
      };
    });
  }

  /** Renders the entries of one group, either social icons or links. */
  function items(group: NavGroup, social: Social[], className: string): string {
    if (group.soc) {
      return social
        .map((entry) => {
          const external = /^https?:/.test(entry.h);
          return (
            '<a class="' +
            className +
            ' orp-soc" href="' +
            escapeHtml(entry.h) +
            '"' +
            (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
            ">" +
            entry.s +
            "<span>" +
            escapeHtml(entry.t) +
            "</span></a>"
          );
        })
        .join("");
    }
    return group.i
      .map((entry) => '<a class="' + className + '" href="' + entry[1] + '">' + escapeHtml(entry[0]) + "</a>")
      .join("");
  }

  window.__orpBuildNavCore = function (options: BuildOptions): boolean {
    if (options.skipArabic && location.pathname.indexOf("/ar") === 0) return true;

    const nav = document.querySelector<HTMLElement>("nav");
    if (!nav || nav.querySelector(".orp-nm")) return true;

    let links = nav.querySelector<HTMLElement>(".nl");
    const right = nav.querySelector<HTMLElement>(".nr");
    if (!right) return false;

    if (!links) {
      if (!options.createLinks) return false;
      const created = document.createElement("div");
      created.className = "nl orp-nl0";
      created.style.display = "none";
      right.insertAdjacentElement("beforebegin", created);
      links = created;
      const join = right.querySelector<HTMLAnchorElement>("a.btn");
      if (join && /^Home/.test(join.textContent ?? "")) {
        join.setAttribute("href", BASE + "#join");
        if (join.firstChild) join.firstChild.textContent = "Join";
      }
    }

    const social = socials();
    if (!social.length) return false;

    /* desktop dropdowns */
    const menu = document.createElement("div");
    menu.className = "orp-nm";
    menu.innerHTML = GROUPS.map((group) => {
      if (group.l) {
        return '<div class="orp-g" data-g="' + group.k + '"><a class="orp-tr orp-ln" href="' + group.l + '">' + group.t + "</a></div>";
      }
      return (
        '<div class="orp-g" data-g="' +
        group.k +
        '"><button type="button" class="orp-tr" aria-expanded="false" aria-controls="orp-dd-' +
        group.k +
        '">' +
        group.t +
        CHEVRON +
        '</button><div class="orp-dd" id="orp-dd-' +
        group.k +
        '" role="group" aria-label="' +
        group.t +
        '">' +
        items(group, social, "orp-di") +
        "</div></div>"
      );
    }).join("");
    links.insertAdjacentElement("afterend", menu);

    /* phone menu button + sheet */
    const button = document.createElement("button");
    button.type = "button";
    button.className = "orp-mb";
    button.setAttribute("aria-label", "Menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "orp-sheet");
    button.innerHTML =
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 8h16M4 16h16"/></svg>';
    right.insertAdjacentElement("beforebegin", button);

    const sheet = document.createElement("div");
    sheet.className = "orp-sheet";
    sheet.id = "orp-sheet";
    sheet.setAttribute("role", "dialog");
    sheet.setAttribute("aria-modal", "true");
    sheet.setAttribute("aria-label", "Menu");
    const sheetTop =
      '<div class="orp-sh-top"><span class="orp-sh-name">Orpita Community</span><button type="button" class="orp-sh-x" aria-label="Close menu"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="orp-sh-body">';
    const sheetGroups = GROUPS.map((group) => {
      if (group.l) return '<a class="orp-sat orp-sln" href="' + group.l + '">' + group.t + "</a>";
      return (
        '<div class="orp-sa" data-g="' +
        group.k +
        '"><button type="button" class="orp-sat" aria-expanded="false" aria-controls="orp-sp-' +
        group.k +
        '">' +
        group.t +
        CHEVRON +
        '</button><div class="orp-sap" id="orp-sp-' +
        group.k +
        '" role="region" aria-label="' +
        group.t +
        '"><div class="orp-sapi' +
        (group.soc ? " orp-sg" : "") +
        '">' +
        items(group, social, "orp-si") +
        "</div></div></div>"
      );
    }).join("");
    sheet.innerHTML =
      sheetTop +
      sheetGroups +
      '</div><div class="orp-sh-foot"><a class="orp-sh-join" href="' +
      BASE +
      '#join">Join Orpita<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a></div>';
    document.body.appendChild(sheet);

    /* one dropdown open at a time */
    let open: HTMLElement | null = null;
    let openTimer = 0;
    let closeTimer = 0;
    const pointerFine = matchMedia("(hover:hover) and (pointer:fine)");

    function setGroup(group: HTMLElement, on: boolean): void {
      const trigger = group.querySelector(".orp-tr");
      if (on) group.setAttribute("data-open", "");
      else group.removeAttribute("data-open");
      trigger?.setAttribute("aria-expanded", on ? "true" : "false");
    }

    function openGroup(group: HTMLElement): void {
      clearTimeout(closeTimer);
      if (open && open !== group) setGroup(open, false);
      setGroup(group, true);
      open = group;
    }

    function closeGroup(returnFocus: boolean): void {
      if (!open) return;
      const group = open;
      setGroup(group, false);
      open = null;
      if (returnFocus) group.querySelector<HTMLElement>(".orp-tr")?.focus();
    }

    menu.querySelectorAll<HTMLElement>(".orp-g").forEach((group) => {
      const trigger = group.querySelector<HTMLElement>(".orp-tr");
      if (!trigger || group.querySelector(".orp-ln")) return;
      trigger.addEventListener("click", () => {
        if (group === open) closeGroup(false);
        else openGroup(group);
      });
      group.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch" || !pointerFine.matches) return;
        clearTimeout(closeTimer);
        clearTimeout(openTimer);
        openTimer = window.setTimeout(() => openGroup(group), 90);
      });
      group.addEventListener("pointerleave", (event) => {
        if (event.pointerType === "touch" || !pointerFine.matches) return;
        clearTimeout(openTimer);
        closeTimer = window.setTimeout(() => {
          if (open === group) closeGroup(false);
        }, 220);
      });
      group.addEventListener("focusout", (event) => {
        if (!group.contains(event.relatedTarget as Node | null) && open === group) closeGroup(false);
      });
      group.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && open === group) {
          event.stopPropagation();
          closeGroup(true);
        }
      });
    });

    document.addEventListener("pointerdown", (event) => {
      if (open && !open.contains(event.target as Node)) closeGroup(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (open) closeGroup(true);
      else if (sheet.classList.contains("on")) closeSheet();
    });

    /* the sheet */
    let lastFocus: HTMLElement | null = null;

    function openSheet(): void {
      lastFocus = document.activeElement as HTMLElement | null;
      sheet.classList.add("on");
      document.documentElement.classList.add("orp-sh-lock");
      button.setAttribute("aria-expanded", "true");
      setTimeout(() => sheet.querySelector<HTMLElement>(".orp-sh-x")?.focus(), 30);
    }

    function closeSheet(): void {
      sheet.classList.remove("on");
      document.documentElement.classList.remove("orp-sh-lock");
      button.setAttribute("aria-expanded", "false");
      lastFocus?.focus();
    }

    button.addEventListener("click", () => {
      if (sheet.classList.contains("on")) closeSheet();
      else openSheet();
    });
    sheet.querySelector(".orp-sh-x")?.addEventListener("click", closeSheet);
    sheet.addEventListener("click", (event) => {
      if ((event.target as Element | null)?.closest("a")) closeSheet();
    });
    sheet.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const focusable = Array.from(sheet.querySelectorAll<HTMLElement>("button,a[href]")).filter(
        (el) => el.offsetParent !== null,
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    });
    sheet.querySelectorAll<HTMLElement>(".orp-sat").forEach((trigger) => {
      trigger.addEventListener("click", () => {
        const group = trigger.parentElement;
        if (!group) return;
        const opening = !group.hasAttribute("data-open");
        sheet.querySelectorAll<HTMLElement>(".orp-sa").forEach((other) => {
          other.removeAttribute("data-open");
          other.querySelector(".orp-sat")?.setAttribute("aria-expanded", "false");
        });
        if (opening) {
          group.setAttribute("data-open", "");
          trigger.setAttribute("aria-expanded", "true");
        }
      });
    });
    matchMedia("(min-width:760px)").addEventListener("change", (event) => {
      if (event.matches && sheet.classList.contains("on")) closeSheet();
    });

    /* scroll-spy dot on Explore (reuses the original spy class on the hidden links) */
    const bar = nav;
    const explore = menu.querySelector<HTMLElement>("[data-g=gm] .orp-tr");
    let spyFrame = 0;
    function spy(): void {
      spyFrame = 0;
      if (!explore) return;
      explore.classList.toggle("orp-on", !!bar.querySelector('.nl a[href="#games"].orp-on'));
    }
    addEventListener(
      "scroll",
      () => {
        if (!spyFrame) spyFrame = requestAnimationFrame(spy);
      },
      { passive: true },
    );
    spy();
    return true;
  };

  /* Wait for React to render the bar and the footer before building on them. */
  if (document.querySelector("main") && !document.querySelector(".orp-uc")) {
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      let built = false;
      try {
        const nav = document.querySelector("nav");
        built = !!nav && hydrated(nav) && !!document.querySelector(".orp-foot") && window.__orpBuildNav();
      } catch {
        built = false;
      }
      if (built || tries > 100) clearInterval(timer);
    }, 200);
  }

  /** True once React has taken over the element, so it is safe to add to it. */
  function hydrated(el: Element): boolean {
    for (const key in el) if (key.indexOf("__reactFiber") === 0) return true;
    return false;
  }
})();
