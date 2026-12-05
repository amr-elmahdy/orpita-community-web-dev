"use strict";
/**
 * Builds the site footer: brand block, social icons, link columns and the bottom line.
 * Used by every page, so the markup lives here instead of in each page component.
 */
window.__orpBuildFoot = function (locale, copy) {
    const base = "/" + locale + "/";
    const DISCORD = "https://discord.gg/9afUNNWVM6";
    const DISCORD_SERVER_ID = "1546927242896998442";
    const UNDER_CONSTRUCTION = "/en/under-construction/";
    /* The press kit is a Drive folder, not a page: absolute, opened in its own tab, never
       rewritten to a locale path. */
    const PRESSKIT = "https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M";
    const ICONS = {
        fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
        ig: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
        itch: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
        gh: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
        yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
        li: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
        /* Tabler Icons, brand-discord, outline (MIT). Kept as paths so it stays inline like the others. */
        dc: '<path d="M8 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M14 12a1 1 0 1 0 2 0a1 1 0 0 0 -2 0"/><path d="M15.5 17c0 1 1.5 3 2 3c1.5 0 2.833 -1.667 3.5 -3c.667 -1.667 .5 -5.833 -1.5 -11.5c-1.457 -1.015 -3 -1.34 -4.5 -1.5l-.972 1.923a11.913 11.913 0 0 0 -4.053 0l-.975 -1.923c-1.5 .16 -3.043 .485 -4.5 1.5c-2 5.667 -2.167 9.833 -1.5 11.5c.667 1.333 2 3 3.5 3c.5 0 2 -2 2 -3"/><path d="M7 16.5c3.5 1 6.5 1 10 0"/>',
    };
    const SOCIALS = [
        ["mail", "mailto:orpitastudios@gmail.com", "Email"],
        ["fb", "https://www.facebook.com/OrpitaCommunity", "Facebook"],
        ["ig", "https://www.instagram.com/orpita_community/", "Instagram"],
        ["li", "https://www.linkedin.com/company/orpita-community/", "LinkedIn"],
        ["yt", "https://www.youtube.com/@orpita-community", "YouTube"],
        ["itch", "https://orpita-community.itch.io/", "itch.io"],
        ["gh", "https://github.com/Orpita-Community", "GitHub"],
        ["dc", DISCORD, "Discord"],
    ];
    function icon(key) {
        return ('<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
            ICONS[key] +
            "</svg>");
    }
    function column(title, links) {
        return '<div class="of-col"><h4>' + title + "</h4>" + links + "</div>";
    }
    function link(href, text) {
        return '<a href="' + href + '">' + text + "</a>";
    }
    /** A link that leaves the site: new tab, no opener, no locale rewriting. */
    function extLink(href, text) {
        return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
    }
    const socials = SOCIALS.map(([key, href, label]) => {
        const external = href.indexOf("http") === 0;
        return ('<a class="of-ic" href="' +
            href +
            '"' +
            (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
            ' aria-label="' +
            label +
            '" title="' +
            label +
            '">' +
            icon(key) +
            "</a>");
    }).join("");
    /* The Discord mark in brand blurple. The block header shows the real logo, filled; the social
       row above keeps the monochrome outline glyph the other icons use. */
    const DC_BRAND = '<svg class="of-dc-mark" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>';
    const element = document.createElement("div");
    element.className = "orp-foot";
    element.innerHTML =
        '<div class="of-top"><div class="of-brand"><img src="/images/orpita.webp" alt="Orpita"><b>Orpita Community</b><p>A community for game makers</p><div class="of-icons">' +
            socials +
            "</div></div>" +
            column("Explore", link(base + "games/", "Games") +
                link(base + "news/", "News") +
                link(base + "#story", "Our Story") +
                link(base + "about/", "About")) +
            column("Community", link(base + "join/", "Join Orpita") +
                link(base + "seasons/", "Seasons") +
                link(UNDER_CONSTRUCTION, "Collaboration") +
                link(UNDER_CONSTRUCTION, "Orpita Game Jam")) +
            column("Resources", link(base + "game-research/", "Game industry research") +
                extLink(PRESSKIT, "Presskit") +
                link(base + "contact/", "Contact") +
                link("/en/privacy/", "Privacy")) +
            '<div class="of-dc" data-of-dc>' +
            '<div class="of-dc-head">' +
            '<span class="of-dc-logo">' + DC_BRAND + "</span>" +
            '<span class="of-dc-txt"><b data-of-dc-name>Orpita Discord</b>' +
            '<small class="of-dc-status"><i class="of-dc-dot" data-of-dc-dot data-live="false" aria-hidden="true"></i>' +
            '<span data-of-dc-count>Join the server</span></small></span>' +
            "</div>" +
            '<div class="of-dc-body" data-of-dc-body hidden>' +
            '<p class="of-dc-label" data-of-dc-online-label>Online</p>' +
            '<ul class="of-dc-members" data-of-dc-members></ul>' +
            '<div class="of-dc-chans" data-of-dc-chans hidden>' +
            '<p class="of-dc-label">Voice</p>' +
            '<ul class="of-dc-chan-list" data-of-dc-chan-list></ul>' +
            "</div>" +
            "</div>" +
            '<a class="of-dc-btn" href="' + DISCORD + '" target="_blank" rel="noopener noreferrer">Join Discord</a>' +
            "</div>" +
            "</div>" +
            '<div class="of-bot"><span></span><a href="#top" class="of-up"></a></div>';
    /* Server preview in Discord's own widget layout: header, who is online, voice channels,
       join button. With a nearly empty server the member list collapses and the block still
       reads as a real widget; if the fetch fails it falls back to the plain join button. */
    const dcName = element.querySelector("[data-of-dc-name]");
    const dcCount = element.querySelector("[data-of-dc-count]");
    const dcBody = element.querySelector("[data-of-dc-body]");
    const dcMembers = element.querySelector("[data-of-dc-members]");
    const dcChans = element.querySelector("[data-of-dc-chans]");
    const dcChanList = element.querySelector("[data-of-dc-chan-list]");
    const dcOnlineLabel = element.querySelector("[data-of-dc-online-label]");
    const dcDot = element.querySelector("[data-of-dc-dot]");
    fetch("https://discord.com/api/guilds/" + DISCORD_SERVER_ID + "/widget.json")
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
        var _a, _b, _c, _d;
        if (!data)
            return;
        if (data.name && dcName)
            dcName.textContent = data.name;
        const online = (_a = data.presence_count) !== null && _a !== void 0 ? _a : (data.members ? data.members.length : 0);
        if (dcCount)
            dcCount.textContent = online === 1 ? "1 Online" : online > 0 ? online + " Online" : "Join the server";
        if (dcDot)
            dcDot.dataset.live = online > 0 ? "true" : "false";
        const members = ((_b = data.members) !== null && _b !== void 0 ? _b : []).slice(0, 4);
        if (dcMembers && members.length) {
            dcMembers.innerHTML = members
                .map((m) => {
                var _a;
                const name = ((_a = m.username) !== null && _a !== void 0 ? _a : "Member").replace(/[<>&]/g, "");
                const avatar = m.avatar_url
                    ? '<img src="' + m.avatar_url + '" alt="" loading="lazy" decoding="async">'
                    : '<span class="of-dc-av of-dc-av-empty" aria-hidden="true"></span>';
                return '<li class="of-dc-member">' + avatar + '<span class="of-dc-mname">' + name + "</span></li>";
            })
                .join("");
        }
        if (dcOnlineLabel && !members.length)
            dcOnlineLabel.hidden = true;
        if (dcBody && (members.length || ((_c = data.channels) !== null && _c !== void 0 ? _c : []).length))
            dcBody.hidden = false;
        const chans = ((_d = data.channels) !== null && _d !== void 0 ? _d : []).slice(0, 3);
        if (dcChanList && dcChans && chans.length) {
            dcChanList.innerHTML = chans
                .map((c) => {
                var _a;
                return '<li class="of-dc-chan"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg><span>' +
                    ((_a = c.name) !== null && _a !== void 0 ? _a : "Voice").replace(/[<>&]/g, "") +
                    "</span></li>";
            })
                .join("");
            dcChans.hidden = false;
        }
    })
        .catch(() => {
        /* offline or blocked: the button still works */
    });
    const copyLine = element.querySelector(".of-bot span");
    if (copyLine)
        copyLine.textContent = copy || "© Orpita Community";
    const toTop = element.querySelector(".of-up");
    if (toTop) {
        toTop.textContent = "Back to top";
        toTop.addEventListener("click", (event) => {
            event.preventDefault();
            window.scrollTo({
                top: 0,
                behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            });
        });
    }
    return element;
};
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
 * Home page: swaps in the shared footer and the navigation wordmark once React has rendered
 * them, then adds the moving pill behind the nav links and keeps it on the section in view.
 */
(function () {
    /** True once React has taken over the element, so it is safe to add to it. */
    function hydrated(el) {
        for (const key in el)
            if (key.indexOf("__reactFiber") === 0)
                return true;
        return false;
    }
    function footer() {
        var _a;
        const foot = document.querySelector("footer");
        if (!foot)
            return true;
        if (foot.querySelector(".orp-foot"))
            return true;
        if (!hydrated(foot))
            return false;
        const lines = foot.querySelectorAll(".wrap>span");
        if (lines.length < 2)
            return false;
        foot.appendChild(window.__orpBuildFoot("en", (_a = lines[0].textContent) !== null && _a !== void 0 ? _a : undefined));
        foot.classList.add("orp-footed");
        return true;
    }
    function nav() {
        const bar = document.querySelector("nav");
        if (!bar)
            return true;
        if (bar.querySelector(".orp-word"))
            return true;
        if (!hydrated(bar))
            return false;
        const logo = bar.querySelector("img");
        const links = bar.querySelector(".nl");
        if (!logo || !links)
            return false;
        const word = document.createElement("span");
        word.className = "orp-word";
        word.setAttribute("aria-hidden", "true");
        word.textContent = "Orpita Community";
        logo.insertAdjacentElement("afterend", word);
        const pill = document.createElement("i");
        pill.className = "orp-pill";
        pill.setAttribute("aria-hidden", "true");
        links.insertBefore(pill, links.firstChild);
        links.style.position = "relative";
        const items = Array.from(links.querySelectorAll("a"));
        let active = null;
        let hovered = null;
        function moveTo(link) {
            if (!link) {
                pill.style.opacity = "0";
                return;
            }
            pill.style.opacity = "1";
            pill.style.width = link.offsetWidth + "px";
            pill.style.transform = "translateX(" + link.offsetLeft + "px)";
        }
        function show() {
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
        function spy() {
            let best = null;
            const line = innerHeight * 0.4;
            items.forEach((link) => {
                const id = (link.getAttribute("href") || "").replace("#", "");
                const section = id ? document.getElementById(id) : null;
                if (!section)
                    return;
                const box = section.getBoundingClientRect();
                if (box.top <= line && box.bottom > line)
                    best = link;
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
        if ((footDone && navDone) || tries > 75)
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
"use strict";
/**
 * The site navigation, built from the server-rendered bar: link groups with dropdowns, the
 * phone menu button and its sheet, keyboard and pointer behaviour, and the scroll-spy dot.
 *
 * Both navigation bundles use this: the home page (shared/nav-menu.ts) and the inner pages
 * (site/nav-menu-inner-pages.ts). The inner pages pass createLinks because some of them
 * render the bar without a link list.
 */
(function () {
    const UNDER_CONSTRUCTION = "/en/under-construction/";
    const BASE = "/en/";
    const CHEVRON = '<svg class="orp-ch" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
    const GROUPS = [
        { k: "gm", t: "Games", l: BASE + "games/", i: [] },
        { k: "nw", t: "News", l: BASE + "news/", i: [] },
        /* Seasons is a plain link: the bar has no dropdowns left until the jam and collaboration
           pages exist, and both of those stay in the footer for now. */
        { k: "cm", t: "Seasons", l: BASE + "seasons/", i: [] },
        { k: "ab", t: "About", l: BASE + "about/", i: [] },
        /* kept for later, hidden from the nav: Resources returns when Presskit and Research exist */
        {
            k: "rs",
            t: "Resources",
            h: 1,
            i: [
                ["Game industry research", BASE + "game-research/"],
                ["Presskit", UNDER_CONSTRUCTION],
            ],
        },
        { k: "ct", t: "Connect", h: 1, soc: true, i: [] },
    ].filter((group) => !group.h);
    function escapeHtml(value) {
        return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;");
    }
    /** Reads the social icons the footer builder has already rendered. */
    function socials() {
        return Array.from(document.querySelectorAll(".orp-foot a.of-ic")).map((link) => {
            var _a;
            const icon = link.querySelector("svg");
            return {
                h: (_a = link.getAttribute("href")) !== null && _a !== void 0 ? _a : "",
                t: link.getAttribute("aria-label") || link.title,
                s: icon ? icon.outerHTML : "",
            };
        });
    }
    /** Renders the entries of one group, either social icons or links. */
    function items(group, social, className) {
        if (group.soc) {
            return social
                .map((entry) => {
                const external = /^https?:/.test(entry.h);
                return ('<a class="' +
                    className +
                    ' orp-soc" href="' +
                    escapeHtml(entry.h) +
                    '"' +
                    (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
                    ">" +
                    entry.s +
                    "<span>" +
                    escapeHtml(entry.t) +
                    "</span></a>");
            })
                .join("");
        }
        return group.i
            .map((entry) => '<a class="' + className + '" href="' + entry[1] + '">' + escapeHtml(entry[0]) + "</a>")
            .join("");
    }
    window.__orpBuildNavCore = function (options) {
        var _a, _b;
        const nav = document.querySelector("nav");
        if (!nav || nav.querySelector(".orp-nm"))
            return true;
        let links = nav.querySelector(".nl");
        const right = nav.querySelector(".nr");
        if (!right)
            return false;
        if (!links) {
            if (!options.createLinks)
                return false;
            const created = document.createElement("div");
            created.className = "nl orp-nl0";
            created.style.display = "none";
            right.insertAdjacentElement("beforebegin", created);
            links = created;
            const join = right.querySelector("a.btn");
            if (join && /^Home/.test((_a = join.textContent) !== null && _a !== void 0 ? _a : "")) {
                join.setAttribute("href", BASE + "join/");
                if (join.firstChild)
                    join.firstChild.textContent = "Join";
            }
        }
        const social = socials();
        if (!social.length)
            return false;
        /* desktop dropdowns */
        const menu = document.createElement("div");
        menu.className = "orp-nm";
        menu.innerHTML = GROUPS.map((group) => {
            if (group.l) {
                return '<div class="orp-g" data-g="' + group.k + '"><a class="orp-tr orp-ln" href="' + group.l + '">' + group.t + "</a></div>";
            }
            return ('<div class="orp-g" data-g="' +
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
                "</div></div>");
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
        const sheetTop = '<div class="orp-sh-top"><span class="orp-sh-name">Orpita Community</span><button type="button" class="orp-sh-x" aria-label="Close menu"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="orp-sh-body">';
        const sheetGroups = GROUPS.map((group) => {
            if (group.l)
                return '<a class="orp-sat orp-sln" href="' + group.l + '">' + group.t + "</a>";
            return ('<div class="orp-sa" data-g="' +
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
                "</div></div></div>");
        }).join("");
        sheet.innerHTML =
            sheetTop +
                sheetGroups +
                '</div><div class="orp-sh-foot"><a class="orp-sh-join" href="' +
                BASE +
                'join/">Join Orpita<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg></a></div>';
        document.body.appendChild(sheet);
        /* one dropdown open at a time */
        let open = null;
        let openTimer = 0;
        let closeTimer = 0;
        const pointerFine = matchMedia("(hover:hover) and (pointer:fine)");
        function setGroup(group, on) {
            const trigger = group.querySelector(".orp-tr");
            if (on)
                group.setAttribute("data-open", "");
            else
                group.removeAttribute("data-open");
            trigger === null || trigger === void 0 ? void 0 : trigger.setAttribute("aria-expanded", on ? "true" : "false");
        }
        function openGroup(group) {
            clearTimeout(closeTimer);
            if (open && open !== group)
                setGroup(open, false);
            setGroup(group, true);
            open = group;
        }
        function closeGroup(returnFocus) {
            var _a;
            if (!open)
                return;
            const group = open;
            setGroup(group, false);
            open = null;
            if (returnFocus)
                (_a = group.querySelector(".orp-tr")) === null || _a === void 0 ? void 0 : _a.focus();
        }
        menu.querySelectorAll(".orp-g").forEach((group) => {
            const trigger = group.querySelector(".orp-tr");
            if (!trigger || group.querySelector(".orp-ln"))
                return;
            trigger.addEventListener("click", () => {
                if (group === open)
                    closeGroup(false);
                else
                    openGroup(group);
            });
            group.addEventListener("pointerenter", (event) => {
                if (event.pointerType === "touch" || !pointerFine.matches)
                    return;
                clearTimeout(closeTimer);
                clearTimeout(openTimer);
                openTimer = window.setTimeout(() => openGroup(group), 90);
            });
            group.addEventListener("pointerleave", (event) => {
                if (event.pointerType === "touch" || !pointerFine.matches)
                    return;
                clearTimeout(openTimer);
                closeTimer = window.setTimeout(() => {
                    if (open === group)
                        closeGroup(false);
                }, 220);
            });
            group.addEventListener("focusout", (event) => {
                if (!group.contains(event.relatedTarget) && open === group)
                    closeGroup(false);
            });
            group.addEventListener("keydown", (event) => {
                if (event.key === "Escape" && open === group) {
                    event.stopPropagation();
                    closeGroup(true);
                }
            });
        });
        document.addEventListener("pointerdown", (event) => {
            if (open && !open.contains(event.target))
                closeGroup(false);
        });
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape")
                return;
            if (open)
                closeGroup(true);
            else if (sheet.classList.contains("on"))
                closeSheet();
        });
        /* the sheet */
        let lastFocus = null;
        function openSheet() {
            lastFocus = document.activeElement;
            sheet.classList.add("on");
            document.documentElement.classList.add("orp-sh-lock");
            button.setAttribute("aria-expanded", "true");
            setTimeout(() => { var _a; return (_a = sheet.querySelector(".orp-sh-x")) === null || _a === void 0 ? void 0 : _a.focus(); }, 30);
        }
        function closeSheet() {
            sheet.classList.remove("on");
            document.documentElement.classList.remove("orp-sh-lock");
            button.setAttribute("aria-expanded", "false");
            lastFocus === null || lastFocus === void 0 ? void 0 : lastFocus.focus();
        }
        button.addEventListener("click", () => {
            if (sheet.classList.contains("on"))
                closeSheet();
            else
                openSheet();
        });
        (_b = sheet.querySelector(".orp-sh-x")) === null || _b === void 0 ? void 0 : _b.addEventListener("click", closeSheet);
        sheet.addEventListener("click", (event) => {
            var _a;
            if ((_a = event.target) === null || _a === void 0 ? void 0 : _a.closest("a"))
                closeSheet();
        });
        sheet.addEventListener("keydown", (event) => {
            if (event.key !== "Tab")
                return;
            const focusable = Array.from(sheet.querySelectorAll("button,a[href]")).filter((el) => el.offsetParent !== null);
            if (!focusable.length)
                return;
            const first = focusable[0];
            const last = focusable[focusable.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        });
        sheet.querySelectorAll(".orp-sat").forEach((trigger) => {
            trigger.addEventListener("click", () => {
                const group = trigger.parentElement;
                if (!group)
                    return;
                const opening = !group.hasAttribute("data-open");
                sheet.querySelectorAll(".orp-sa").forEach((other) => {
                    var _a;
                    other.removeAttribute("data-open");
                    (_a = other.querySelector(".orp-sat")) === null || _a === void 0 ? void 0 : _a.setAttribute("aria-expanded", "false");
                });
                if (opening) {
                    group.setAttribute("data-open", "");
                    trigger.setAttribute("aria-expanded", "true");
                }
            });
        });
        matchMedia("(min-width:760px)").addEventListener("change", (event) => {
            if (event.matches && sheet.classList.contains("on"))
                closeSheet();
        });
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
            }
            catch {
                built = false;
            }
            if (built || tries > 100)
                clearInterval(timer);
        }, 200);
    }
    /** True once React has taken over the element, so it is safe to add to it. */
    function hydrated(el) {
        for (const key in el)
            if (key.indexOf("__reactFiber") === 0)
                return true;
        return false;
    }
})();
"use strict";
/**
 * Home page and under-construction: the shared navigation, built on the bar the page already
 * renders.
 */
window.__orpBuildNav = () => window.__orpBuildNavCore({});
