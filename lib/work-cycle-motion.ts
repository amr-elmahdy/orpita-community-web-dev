/**
 * The "how we work" section's motion, owned by WorkCycle: the rounded outline
 * that follows the open tab (a CSS path() custom property, --shape, on the
 * section), the phone expand/collapse of its panels, the ghost copy that keeps
 * a desktop tab change from jumping, and the off-screen pause class.
 *
 * This is the behaviour the identity script used to add from outside React;
 * the timings, easings, classes and custom properties are unchanged. The
 * outline needs no extra element, so it scales with the section.
 */
export function bindWorkflowMotion(section: HTMLElement): () => void {
  /** Shape of the outline in the section's own coordinates. */
  type Shape = { W: number; H: number; t: number; b: number; c: number };

  const TOP_RADIUS = 23;
  const TAB_RADIUS = 16;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  /** Panel heights remembered before a tab opens, used by the phone collapse animation. */
  const openHeights = new WeakMap<HTMLElement, number>();
  /**
   * Panels with a phone animation in flight. The observer below watches the very attributes this
   * animation writes (a collapsing panel is unhidden so it can be seen shrinking, then hidden
   * again), so it has to ignore its own writes or it starts the same collapse forever.
   */
  const animating = new WeakSet<HTMLElement>();
  const timers = new Set<ReturnType<typeof setTimeout>>();
  const ac = new AbortController();
  const { signal } = ac;
  let current: Shape | null = null;
  let frame = 0;
  let busy = false;
  let ghost: HTMLElement | null = null;

  const later = (fn: () => void, ms: number) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      fn();
    }, ms);
    timers.add(timer);
    return timer;
  };

  /** Rounds to two decimals so the generated path stays short. */
  function round(value: number): number {
    return Math.round(value * 100) / 100;
  }

  function clamp(value: number): number {
    return value < 0 ? 0 : value > 1 ? 1 : value;
  }

  /** Builds the outline path around the open tab. */
  function build(W: number, H: number, c: number, t: number, b: number): string {
    const kt = clamp(t / (TOP_RADIUS + TAB_RADIUS));
    const kb = clamp((H - b) / (TOP_RADIUS + TAB_RADIUS));
    const Rt = TOP_RADIUS * kt;
    const rt = TAB_RADIUS * kt;
    const Rb = TOP_RADIUS * kb;
    const rb = TAB_RADIUS * kb;
    return (
      "M " +
      round(c + Rt) +
      ",0 H " +
      round(W - TOP_RADIUS) +
      " A " +
      TOP_RADIUS +
      " " +
      TOP_RADIUS +
      " 0 0 1 " +
      W +
      "," +
      TOP_RADIUS +
      " V " +
      round(H - TOP_RADIUS) +
      " A " +
      TOP_RADIUS +
      " " +
      TOP_RADIUS +
      " 0 0 1 " +
      round(W - TOP_RADIUS) +
      "," +
      H +
      " H " +
      round(c + Rb) +
      " A " +
      round(Rb) +
      " " +
      round(Rb) +
      " 0 0 1 " +
      c +
      "," +
      round(H - Rb) +
      " V " +
      round(b + rb) +
      " A " +
      round(rb) +
      " " +
      round(rb) +
      " 0 0 0 " +
      round(c - rb) +
      "," +
      round(b) +
      " H " +
      TOP_RADIUS +
      " A " +
      TOP_RADIUS +
      " " +
      TOP_RADIUS +
      " 0 0 1 0," +
      round(b - TOP_RADIUS) +
      " V " +
      round(t + TOP_RADIUS) +
      " A " +
      TOP_RADIUS +
      " " +
      TOP_RADIUS +
      " 0 0 1 " +
      TOP_RADIUS +
      "," +
      round(t) +
      " H " +
      round(c - rt) +
      " A " +
      round(rt) +
      " " +
      round(rt) +
      " 0 0 0 " +
      c +
      "," +
      round(t - rt) +
      " V " +
      round(Rt) +
      " A " +
      round(Rt) +
      " " +
      round(Rt) +
      " 0 0 1 " +
      round(c + Rt) +
      ",0 Z"
    );
  }

  function paint(shape: Shape): void {
    section.style.setProperty("--shape", 'path("' + build(shape.W, shape.H, shape.c, shape.t, shape.b) + '")');
  }

  function ease(x: number): number {
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /** Measures the open tab and either snaps the outline or animates it there. */
  function update(): void {
    const tab = section.querySelector<HTMLElement>('.work-tab[aria-expanded="true"]');
    if (!tab || window.innerWidth < 760) {
      section.style.removeProperty("--shape");
      current = null;
      return;
    }
    const sectionBox = section.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    const shape: Shape = {
      W: sectionBox.width,
      H: sectionBox.height,
      t: tabBox.top - sectionBox.top,
      b: tabBox.bottom - sectionBox.top,
      c: tabBox.right - sectionBox.left,
    };
    if (shape.W < shape.c + 2 * TOP_RADIUS || shape.H <= 0) return;
    if (shape.t <= 1) shape.t = 0;
    if (shape.b >= shape.H - 1) shape.b = shape.H;

    const previous = current;
    const moved =
      !previous ||
      Math.abs(previous.W - shape.W) > 1 ||
      Math.abs(previous.H - shape.H) > 1 ||
      Math.abs(previous.c - shape.c) > 1;
    if (moved || reduced.matches) {
      cancelAnimationFrame(frame);
      current = shape;
      paint(shape);
      return;
    }
    if (Math.abs(previous.t - shape.t) < 0.5 && Math.abs(previous.b - shape.b) < 0.5) {
      current = shape;
      paint(shape);
      return;
    }

    cancelAnimationFrame(frame);
    const from = { t: previous.t, b: previous.b };
    const started = performance.now();
    const duration = 260;
    const step = (now: number): void => {
      const progress = clamp((now - started) / duration);
      const eased = ease(progress);
      current = {
        W: shape.W,
        H: shape.H,
        c: shape.c,
        t: from.t + (shape.t - from.t) * eased,
        b: from.b + (shape.b - from.b) * eased,
      };
      paint(current);
      if (progress < 1) frame = requestAnimationFrame(step);
      else {
        current = shape;
        paint(shape);
      }
    };
    frame = requestAnimationFrame(step);
  }

  function isPhone(): boolean {
    return window.innerWidth < 760;
  }

  /** Remembers how tall each open panel was, so collapsing can animate from that height. */
  function rememberHeights(): void {
    section.querySelectorAll<HTMLElement>(".work-panel:not([hidden])").forEach((panel) => {
      openHeights.set(panel, panel.getBoundingClientRect().height);
    });
  }

  function expand(panel: HTMLElement): void {
    if (reduced.matches || !isPhone()) return;
    /* Reopened while it was still collapsing: drop the collapse and open it from the top. */
    if (animating.has(panel)) clearInlineStyles(panel);
    animating.add(panel);
    const height = panel.scrollHeight;
    panel.style.overflow = "hidden";
    panel.style.height = "0px";
    panel.style.minHeight = "0px";
    panel.style.opacity = "0";
    void panel.offsetHeight;
    panel.style.transition = "height .38s cubic-bezier(.4,0,.2,1),opacity .3s ease";
    panel.style.height = height + "px";
    panel.style.opacity = "1";
    later(() => {
      clearInlineStyles(panel);
      release(panel);
    }, 420);
  }

  function collapse(panel: HTMLElement): void {
    const height = openHeights.get(panel);
    if (reduced.matches || !isPhone() || !height || animating.has(panel)) return;
    const phase = panel.closest(".work-phase");
    const tab = phase?.querySelector(".work-tab");
    animating.add(panel);
    panel.removeAttribute("hidden");
    panel.style.overflow = "hidden";
    panel.style.minHeight = "0px";
    panel.style.height = height + "px";
    void panel.offsetHeight;
    panel.style.transition = "height .38s cubic-bezier(.4,0,.2,1),opacity .3s ease";
    panel.style.height = "0px";
    panel.style.opacity = "0";
    later(() => {
      clearInlineStyles(panel);
      if (tab && tab.getAttribute("aria-expanded") !== "true") panel.setAttribute("hidden", "");
      release(panel);
    }, 400);
  }

  /**
   * Lets go of a panel once its animation has finished. The mutation observer delivers its
   * callback as a microtask after the current task, so the flag has to outlive the write that
   * ended the animation; it is dropped in the next task instead.
   */
  function release(panel: HTMLElement): void {
    later(() => animating.delete(panel), 0);
  }

  function clearInlineStyles(panel: HTMLElement): void {
    for (const key of ["overflow", "height", "minHeight", "opacity", "transition"] as const) {
      panel.style[key] = "";
    }
  }

  /**
   * Desktop tab change: keeps a ghost copy of the outgoing panel in place for one frame so the
   * height change animates instead of jumping. Skipped on phones and with reduced motion.
   * Capture phase, so the ghost is taken before React swaps the panels.
   */
  function ghostOutgoing(event: Event): void {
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
    ghost = panel.cloneNode(true) as HTMLElement;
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
    later(() => {
      ghost?.remove();
      ghost = null;
      busy = false;
    }, 200);
  }

  update();
  section.addEventListener(
    "click",
    (event) => {
      if ((event.target as Element | null)?.closest(".work-tab")) rememberHeights();
    },
    { capture: true, signal },
  );
  section.addEventListener("click", ghostOutgoing, { capture: true, signal });
  const mutations = new MutationObserver((records) => {
    records.forEach((record) => {
      const target = record.target as HTMLElement;
      if (record.attributeName === "hidden" && target.classList.contains("work-panel")) {
        if (animating.has(target)) return;
        if (target.hasAttribute("hidden")) collapse(target);
        else expand(target);
      }
    });
    update();
  });
  mutations.observe(section, {
    attributes: true,
    subtree: true,
    attributeFilter: ["aria-expanded", "class", "hidden"],
  });
  const resizeObserver = window.ResizeObserver ? new ResizeObserver(update) : null;
  resizeObserver?.observe(section);
  window.addEventListener("resize", update, { signal });
  window.visualViewport?.addEventListener("resize", update, { signal });
  window.addEventListener("orientationchange", update, { signal });
  later(update, 500);
  later(update, 1500);
  /* Late layout: web fonts and the images above the section. */
  document.fonts?.ready.then(update);
  window.addEventListener("load", update, { signal });

  /* Pauses the section's motion while it is off screen, as the identity script did. */
  let offscreen: IntersectionObserver | null = null;
  later(() => {
    if (!window.IntersectionObserver) return;
    offscreen = new IntersectionObserver(
      (entries) => {
        const first = entries[0];
        if (!first) return;
        document.documentElement.classList.toggle("orp-wf-off", !first.isIntersecting);
      },
      { rootMargin: "80px" },
    );
    offscreen.observe(section);
  }, 1500);

  return () => {
    ac.abort();
    cancelAnimationFrame(frame);
    mutations.disconnect();
    resizeObserver?.disconnect();
    offscreen?.disconnect();
    timers.forEach(clearTimeout);
    timers.clear();
    ghost?.remove();
    ghost = null;
    section.style.removeProperty("--shape");
    document.documentElement.classList.remove("orp-wf-off");
    section.querySelectorAll<HTMLElement>(".work-panel").forEach(clearInlineStyles);
  };
}
