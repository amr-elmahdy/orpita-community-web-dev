"use strict";
/**
 * Draws the rounded outline that follows the open "how we work" tab, animating
 * between tabs on desktop. The outline is a CSS path() custom property on .workflow, so it
 * scales with the section and needs no extra element.
 */
(function () {
    const TOP_RADIUS = 23;
    const TAB_RADIUS = 16;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    /** Panel heights remembered before a tab opens, used by the phone collapse animation. */
    const openHeights = new WeakMap();
    /**
     * Panels with a phone animation in flight. The observer below watches the very attributes this
     * animation writes (a collapsing panel is unhidden so it can be seen shrinking, then hidden
     * again), so it has to ignore its own writes or it starts the same collapse forever.
     */
    const animating = new WeakSet();
    let current = null;
    let frame = 0;
    /** Rounds to two decimals so the generated path stays short. */
    function round(value) {
        return Math.round(value * 100) / 100;
    }
    function clamp(value) {
        return value < 0 ? 0 : value > 1 ? 1 : value;
    }
    /** Builds the outline path around the open tab. */
    function build(W, H, c, t, b) {
        const kt = clamp(t / (TOP_RADIUS + TAB_RADIUS));
        const kb = clamp((H - b) / (TOP_RADIUS + TAB_RADIUS));
        const Rt = TOP_RADIUS * kt;
        const rt = TAB_RADIUS * kt;
        const Rb = TOP_RADIUS * kb;
        const rb = TAB_RADIUS * kb;
        return ("M " +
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
            ",0 Z");
    }
    function paint(section, shape) {
        section.style.setProperty("--shape", 'path("' + build(shape.W, shape.H, shape.c, shape.t, shape.b) + '")');
    }
    function ease(x) {
        return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    }
    /** Measures the open tab and either snaps the outline or animates it there. */
    function update() {
        const section = document.querySelector(".workflow");
        if (!section)
            return;
        const tab = section.querySelector('.work-tab[aria-expanded="true"]');
        if (!tab || window.innerWidth < 760) {
            section.style.removeProperty("--shape");
            current = null;
            return;
        }
        const sectionBox = section.getBoundingClientRect();
        const tabBox = tab.getBoundingClientRect();
        const shape = {
            W: sectionBox.width,
            H: sectionBox.height,
            t: tabBox.top - sectionBox.top,
            b: tabBox.bottom - sectionBox.top,
            c: tabBox.right - sectionBox.left,
        };
        if (shape.W < shape.c + 2 * TOP_RADIUS || shape.H <= 0)
            return;
        if (shape.t <= 1)
            shape.t = 0;
        if (shape.b >= shape.H - 1)
            shape.b = shape.H;
        const previous = current;
        const moved = !previous ||
            Math.abs(previous.W - shape.W) > 1 ||
            Math.abs(previous.H - shape.H) > 1 ||
            Math.abs(previous.c - shape.c) > 1;
        if (moved || reduced.matches) {
            cancelAnimationFrame(frame);
            current = shape;
            paint(section, shape);
            return;
        }
        if (Math.abs(previous.t - shape.t) < 0.5 && Math.abs(previous.b - shape.b) < 0.5) {
            current = shape;
            paint(section, shape);
            return;
        }
        cancelAnimationFrame(frame);
        const from = { t: previous.t, b: previous.b };
        const started = performance.now();
        const duration = 260;
        const step = (now) => {
            const progress = clamp((now - started) / duration);
            const eased = ease(progress);
            current = {
                W: shape.W,
                H: shape.H,
                c: shape.c,
                t: from.t + (shape.t - from.t) * eased,
                b: from.b + (shape.b - from.b) * eased,
            };
            paint(section, current);
            if (progress < 1)
                frame = requestAnimationFrame(step);
            else {
                current = shape;
                paint(section, shape);
            }
        };
        frame = requestAnimationFrame(step);
    }
    function isPhone() {
        return window.innerWidth < 760;
    }
    /** Remembers how tall each open panel was, so collapsing can animate from that height. */
    function rememberHeights() {
        document.querySelectorAll(".work-panel:not([hidden])").forEach((panel) => {
            openHeights.set(panel, panel.getBoundingClientRect().height);
        });
    }
    function expand(panel) {
        if (reduced.matches || !isPhone())
            return;
        /* Reopened while it was still collapsing: drop the collapse and open it from the top. */
        if (animating.has(panel))
            clearInlineStyles(panel);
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
        setTimeout(() => {
            clearInlineStyles(panel);
            release(panel);
        }, 420);
    }
    function collapse(panel) {
        const height = openHeights.get(panel);
        if (reduced.matches || !isPhone() || !height || animating.has(panel))
            return;
        const phase = panel.closest(".work-phase");
        const tab = phase === null || phase === void 0 ? void 0 : phase.querySelector(".work-tab");
        animating.add(panel);
        panel.removeAttribute("hidden");
        panel.style.overflow = "hidden";
        panel.style.minHeight = "0px";
        panel.style.height = height + "px";
        void panel.offsetHeight;
        panel.style.transition = "height .38s cubic-bezier(.4,0,.2,1),opacity .3s ease";
        panel.style.height = "0px";
        panel.style.opacity = "0";
        setTimeout(() => {
            clearInlineStyles(panel);
            if (tab && tab.getAttribute("aria-expanded") !== "true")
                panel.setAttribute("hidden", "");
            release(panel);
        }, 400);
    }
    /**
     * Lets go of a panel once its animation has finished. The mutation observer delivers its
     * callback as a microtask after the current task, so the flag has to outlive the write that
     * ended the animation; it is dropped in the next task instead.
     */
    function release(panel) {
        setTimeout(() => animating.delete(panel), 0);
    }
    function clearInlineStyles(panel) {
        for (const key of ["overflow", "height", "minHeight", "opacity", "transition"]) {
            panel.style[key] = "";
        }
    }
    function init() {
        var _a;
        const section = document.querySelector(".workflow");
        if (!section) {
            setTimeout(init, 300);
            return;
        }
        update();
        section.addEventListener("click", (event) => {
            var _a;
            if ((_a = event.target) === null || _a === void 0 ? void 0 : _a.closest(".work-tab"))
                rememberHeights();
        }, true);
        new MutationObserver((records) => {
            records.forEach((record) => {
                const target = record.target;
                if (record.attributeName === "hidden" && target.classList.contains("work-panel")) {
                    if (animating.has(target))
                        return;
                    if (target.hasAttribute("hidden"))
                        collapse(target);
                    else
                        expand(target);
                }
            });
            update();
        }).observe(section, {
            attributes: true,
            subtree: true,
            attributeFilter: ["aria-expanded", "class", "hidden"],
        });
        if (window.ResizeObserver)
            new ResizeObserver(update).observe(section);
        window.addEventListener("resize", update);
        (_a = window.visualViewport) === null || _a === void 0 ? void 0 : _a.addEventListener("resize", update);
        window.addEventListener("orientationchange", update);
        setTimeout(update, 500);
        setTimeout(update, 1500);
        setInterval(update, 700);
    }
    if (document.readyState === "loading")
        document.addEventListener("DOMContentLoaded", init);
    else
        init();
})();
"use strict";
/** Labels the story-section artwork so screen readers do not announce it as an unnamed image. */
(function () {
    function fix() {
        document.querySelectorAll(".archive-art").forEach((art) => {
            art.setAttribute("aria-label", "Orpita logo");
        });
    }
    fix();
    setTimeout(fix, 800);
    setTimeout(fix, 2500);
})();
"use strict";
/**
 * Story timeline: on the first scroll that moves the rail, pull the nearest step to the
 * start of the visible area so the section opens on a whole card.
 */
(function () {
    let snapped = false;
    function start() {
        const rail = document.querySelector(".timeline-scroll");
        if (!rail) {
            setTimeout(start, 300);
            return;
        }
        const scroller = rail;
        function snap() {
            const origin = scroller.getBoundingClientRect().left + 6;
            let nearest = null;
            let nearestDistance = Number.POSITIVE_INFINITY;
            for (const step of scroller.querySelectorAll(".journey-step")) {
                const offset = step.getBoundingClientRect().left - origin;
                const distance = Math.abs(offset);
                if (distance < nearestDistance) {
                    nearestDistance = distance;
                    nearest = offset;
                }
            }
            if (nearest !== null && nearestDistance < 90 && nearestDistance > 0.5) {
                scroller.scrollLeft += nearest;
            }
        }
        let ticks = 0;
        const timer = setInterval(() => {
            ticks += 1;
            if (scroller.scrollLeft > 0 && !snapped) {
                snap();
                snapped = true;
            }
            if (ticks > 20)
                clearInterval(timer);
        }, 300);
    }
    start();
})();
"use strict";
/**
 * How-we-work tabs: keeps a ghost copy of the outgoing panel in place for one frame so the
 * height change animates instead of jumping. Skipped on phones and with reduced motion.
 */
(function () {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let busy = false;
    function hook() {
        const section = document.querySelector(".workflow");
        if (!section) {
            setTimeout(hook, 300);
            return;
        }
        section.addEventListener("click", (event) => {
            var _a, _b;
            const target = event.target;
            const tab = (_b = (_a = target === null || target === void 0 ? void 0 : target.closest) === null || _a === void 0 ? void 0 : _a.call(target, ".work-tab")) !== null && _b !== void 0 ? _b : null;
            if (!tab ||
                busy ||
                window.innerWidth < 760 ||
                reduced.matches ||
                tab.getAttribute("aria-expanded") === "true")
                return;
            const panel = section.querySelector(".work-panel:not([hidden])");
            if (!panel)
                return;
            const sectionBox = section.getBoundingClientRect();
            const panelBox = panel.getBoundingClientRect();
            const ghost = panel.cloneNode(true);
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
        }, true);
    }
    hook();
})();
"use strict";
/** Takes the hero foot link out of the tab order and the accessibility tree. */
(function () {
    function fix() {
        const foot = document.querySelector(".hero9 .h9-foot");
        if (!foot)
            return;
        foot.setAttribute("tabindex", "-1");
        foot.setAttribute("aria-hidden", "true");
    }
    fix();
    setTimeout(fix, 800);
    setTimeout(fix, 2500);
})();
"use strict";
/**
 * Join section: copies the role icons and labels into one horizontal rail above the button,
 * replacing the stacked list with a phone-friendly carousel.
 */
(function () {
    /** True once React has taken over the element, so the copy is not overwritten. */
    function hydrated(el) {
        for (const key in el)
            if (key.indexOf("__reactFiber") === 0)
                return true;
        return false;
    }
    function build() {
        const card = document.querySelector("#join .closing-path:first-child");
        if (!card || card.querySelector(".orp-roles"))
            return true;
        if (!hydrated(card))
            return false;
        const roles = document.querySelectorAll(".join-roles .role");
        if (!roles.length)
            return false;
        const rail = document.createElement("div");
        rail.className = "orp-roles";
        rail.setAttribute("aria-hidden", "true");
        roles.forEach((role) => {
            var _a;
            const icon = role.querySelector(".role-icon");
            const label = role.querySelector(".role-label");
            const svg = icon === null || icon === void 0 ? void 0 : icon.querySelector("svg");
            if (!label || !svg)
                return;
            const item = document.createElement("span");
            item.className = "orp-role";
            item.appendChild(svg.cloneNode(true));
            const text = document.createElement("b");
            text.textContent = ((_a = label.textContent) !== null && _a !== void 0 ? _a : "").replace(/\s*\(.*\)\s*$/, "");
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
        if (build() || tries > 75)
            clearInterval(timer);
    }, 200);
})();
"use strict";
/**
 * Home hero: stops the WebGL wave and the mascot renderer while the hero is off screen,
 * and asks the renderers to resize when it comes back.
 */
(function () {
    function start() {
        const hero = document.querySelector(".hero9");
        if (!hero || !window.IntersectionObserver) {
            setTimeout(start, 400);
            return;
        }
        new IntersectionObserver((entries) => {
            const onScreen = entries[0].isIntersecting;
            document.documentElement.classList.toggle("orp-hero-off", !onScreen);
            let paused = document.getElementById("orp-hoff");
            if (!onScreen && !paused) {
                paused = document.createElement("style");
                paused.id = "orp-hoff";
                paused.textContent = "#hero10-wave,#hero12-mascots{display:none!important}";
                document.head.appendChild(paused);
            }
            else if (onScreen && paused)
                paused.remove();
            if (onScreen)
                setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
        }, { rootMargin: "0px" }).observe(hero);
    }
    start();
})();
"use strict";
/** Join section: fades the right edge of the roles rail only while it has more to scroll. */
(function () {
    function update() {
        const rail = document.querySelector("#join .orp-roles");
        if (!rail)
            return;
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
        if (ticks > 12)
            clearInterval(timer);
    }, 500);
})();
"use strict";
/** Publishes the home hero height as --orp-hh, which the background grid fades in below. */
(function () {
    function start() {
        const hero = document.querySelector(".hero9");
        if (!hero) {
            setTimeout(start, 400);
            return;
        }
        const element = hero;
        function publish() {
            // The hero's own height, never its viewport offset: adding scrollY gave a different value
            // whenever this ran while the page was already scrolled, which moved the grid's fade-in point.
            document.documentElement.style.setProperty("--orp-hh", Math.round(element.offsetHeight) + "px");
        }
        publish();
        // Recompute once the layout has settled: fonts, images and the hero's own animations can all
        // change the hero's height after the first paint.
        requestAnimationFrame(publish);
        window.addEventListener("load", publish);
        if (document.fonts && document.fonts.ready)
            document.fonts.ready.then(publish);
        if (window.ResizeObserver)
            new ResizeObserver(publish).observe(element);
        window.addEventListener("resize", publish);
    }
    start();
})();
"use strict";
/** How-we-work section: pauses its motion while the section is off screen. */
(function () {
    function start() {
        const section = document.querySelector(".workflow");
        if (!section || !window.IntersectionObserver) {
            setTimeout(start, 500);
            return;
        }
        new IntersectionObserver((entries) => {
            document.documentElement.classList.toggle("orp-wf-off", !entries[0].isIntersecting);
        }, { rootMargin: "80px" }).observe(section);
    }
    setTimeout(start, 1500);
})();
