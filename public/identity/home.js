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
    const locale = location.pathname.indexOf("/ar") === 0 ? "ar" : "en";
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
        foot.appendChild(window.__orpBuildFoot(locale, (_a = lines[0].textContent) !== null && _a !== void 0 ? _a : undefined));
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
            document.documentElement.style.setProperty("--orp-hh", Math.round(element.getBoundingClientRect().height + scrollY) + "px");
        }
        publish();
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
/* WebGL by OGL, https://github.com/oframe/ogl , license declared as Unlicense (public domain) in its package.json. Tab art shaders: Orpita. */
(() => {
  function ht(e) {
    let t = e[0],
      r = e[1],
      i = e[2];
    return Math.sqrt(t * t + r * r + i * i);
  }
  function ut(e, t) {
    return ((e[0] = t[0]), (e[1] = t[1]), (e[2] = t[2]), e);
  }
  function It(e, t, r, i) {
    return ((e[0] = t), (e[1] = r), (e[2] = i), e);
  }
  function Mt(e, t, r) {
    return (
      (e[0] = t[0] + r[0]),
      (e[1] = t[1] + r[1]),
      (e[2] = t[2] + r[2]),
      e
    );
  }
  function wt(e, t, r) {
    return (
      (e[0] = t[0] - r[0]),
      (e[1] = t[1] - r[1]),
      (e[2] = t[2] - r[2]),
      e
    );
  }
  function Bt(e, t, r) {
    return (
      (e[0] = t[0] * r[0]),
      (e[1] = t[1] * r[1]),
      (e[2] = t[2] * r[2]),
      e
    );
  }
  function Dt(e, t, r) {
    return (
      (e[0] = t[0] / r[0]),
      (e[1] = t[1] / r[1]),
      (e[2] = t[2] / r[2]),
      e
    );
  }
  function gt(e, t, r) {
    return ((e[0] = t[0] * r), (e[1] = t[1] * r), (e[2] = t[2] * r), e);
  }
  function Ut(e, t) {
    let r = t[0] - e[0],
      i = t[1] - e[1],
      n = t[2] - e[2];
    return Math.sqrt(r * r + i * i + n * n);
  }
  function qt(e, t) {
    let r = t[0] - e[0],
      i = t[1] - e[1],
      n = t[2] - e[2];
    return r * r + i * i + n * n;
  }
  function Ft(e) {
    let t = e[0],
      r = e[1],
      i = e[2];
    return t * t + r * r + i * i;
  }
  function kt(e, t) {
    return ((e[0] = -t[0]), (e[1] = -t[1]), (e[2] = -t[2]), e);
  }
  function Wt(e, t) {
    return ((e[0] = 1 / t[0]), (e[1] = 1 / t[1]), (e[2] = 1 / t[2]), e);
  }
  function mt(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = r * r + i * i + n * n;
    return (
      a > 0 && (a = 1 / Math.sqrt(a)),
      (e[0] = t[0] * a),
      (e[1] = t[1] * a),
      (e[2] = t[2] * a),
      e
    );
  }
  function At(e, t) {
    return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
  }
  function Et(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = r[0],
      s = r[1],
      l = r[2];
    return (
      (e[0] = n * l - a * s),
      (e[1] = a * h - i * l),
      (e[2] = i * s - n * h),
      e
    );
  }
  function jt(e, t, r, i) {
    let n = t[0],
      a = t[1],
      h = t[2];
    return (
      (e[0] = n + i * (r[0] - n)),
      (e[1] = a + i * (r[1] - a)),
      (e[2] = h + i * (r[2] - h)),
      e
    );
  }
  function Gt(e, t, r, i, n) {
    let a = Math.exp(-i * n),
      h = t[0],
      s = t[1],
      l = t[2];
    return (
      (e[0] = r[0] + (h - r[0]) * a),
      (e[1] = r[1] + (s - r[1]) * a),
      (e[2] = r[2] + (l - r[2]) * a),
      e
    );
  }
  function Qt(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = r[3] * i + r[7] * n + r[11] * a + r[15];
    return (
      (h = h || 1),
      (e[0] = (r[0] * i + r[4] * n + r[8] * a + r[12]) / h),
      (e[1] = (r[1] * i + r[5] * n + r[9] * a + r[13]) / h),
      (e[2] = (r[2] * i + r[6] * n + r[10] * a + r[14]) / h),
      e
    );
  }
  function Xt(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = r[3] * i + r[7] * n + r[11] * a + r[15];
    return (
      (h = h || 1),
      (e[0] = (r[0] * i + r[4] * n + r[8] * a) / h),
      (e[1] = (r[1] * i + r[5] * n + r[9] * a) / h),
      (e[2] = (r[2] * i + r[6] * n + r[10] * a) / h),
      e
    );
  }
  function Yt(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2];
    return (
      (e[0] = i * r[0] + n * r[3] + a * r[6]),
      (e[1] = i * r[1] + n * r[4] + a * r[7]),
      (e[2] = i * r[2] + n * r[5] + a * r[8]),
      e
    );
  }
  function Ht(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = r[0],
      s = r[1],
      l = r[2],
      c = r[3],
      f = s * a - l * n,
      d = l * i - h * a,
      p = h * n - s * i,
      u = s * p - l * d,
      m = l * f - h * p,
      g = h * d - s * f,
      x = c * 2;
    return (
      (f *= x),
      (d *= x),
      (p *= x),
      (u *= 2),
      (m *= 2),
      (g *= 2),
      (e[0] = i + f + u),
      (e[1] = n + d + m),
      (e[2] = a + p + g),
      e
    );
  }
  var Zt = (function () {
    let e = [0, 0, 0],
      t = [0, 0, 0];
    return function (r, i) {
      (ut(e, r), ut(t, i), mt(e, e), mt(t, t));
      let n = At(e, t);
      return n > 1 ? 0 : n < -1 ? Math.PI : Math.acos(n);
    };
  })();
  function $t(e, t) {
    return e[0] === t[0] && e[1] === t[1] && e[2] === t[2];
  }
  var I = class e extends Array {
    constructor(t = 0, r = t, i = t) {
      return (super(t, r, i), this);
    }
    get x() {
      return this[0];
    }
    get y() {
      return this[1];
    }
    get z() {
      return this[2];
    }
    set x(t) {
      this[0] = t;
    }
    set y(t) {
      this[1] = t;
    }
    set z(t) {
      this[2] = t;
    }
    set(t, r = t, i = t) {
      return t.length ? this.copy(t) : (It(this, t, r, i), this);
    }
    copy(t) {
      return (ut(this, t), this);
    }
    add(t, r) {
      return (r ? Mt(this, t, r) : Mt(this, this, t), this);
    }
    sub(t, r) {
      return (r ? wt(this, t, r) : wt(this, this, t), this);
    }
    multiply(t) {
      return (t.length ? Bt(this, this, t) : gt(this, this, t), this);
    }
    divide(t) {
      return (t.length ? Dt(this, this, t) : gt(this, this, 1 / t), this);
    }
    inverse(t = this) {
      return (Wt(this, t), this);
    }
    len() {
      return ht(this);
    }
    distance(t) {
      return t ? Ut(this, t) : ht(this);
    }
    squaredLen() {
      return Ft(this);
    }
    squaredDistance(t) {
      return t ? qt(this, t) : Ft(this);
    }
    negate(t = this) {
      return (kt(this, t), this);
    }
    cross(t, r) {
      return (r ? Et(this, t, r) : Et(this, this, t), this);
    }
    scale(t) {
      return (gt(this, this, t), this);
    }
    normalize() {
      return (mt(this, this), this);
    }
    dot(t) {
      return At(this, t);
    }
    equals(t) {
      return $t(this, t);
    }
    applyMatrix3(t) {
      return (Yt(this, this, t), this);
    }
    applyMatrix4(t) {
      return (Qt(this, this, t), this);
    }
    scaleRotateMatrix4(t) {
      return (Xt(this, this, t), this);
    }
    applyQuaternion(t) {
      return (Ht(this, this, t), this);
    }
    angle(t) {
      return Zt(this, t);
    }
    lerp(t, r) {
      return (jt(this, this, t, r), this);
    }
    smoothLerp(t, r, i) {
      return (Gt(this, this, t, r, i), this);
    }
    clone() {
      return new e(this[0], this[1], this[2]);
    }
    fromArray(t, r = 0) {
      return (
        (this[0] = t[r]),
        (this[1] = t[r + 1]),
        (this[2] = t[r + 2]),
        this
      );
    }
    toArray(t = [], r = 0) {
      return ((t[r] = this[0]), (t[r + 1] = this[1]), (t[r + 2] = this[2]), t);
    }
    transformDirection(t) {
      let r = this[0],
        i = this[1],
        n = this[2];
      return (
        (this[0] = t[0] * r + t[4] * i + t[8] * n),
        (this[1] = t[1] * r + t[5] * i + t[9] * n),
        (this[2] = t[2] * r + t[6] * i + t[10] * n),
        this.normalize()
      );
    }
  };
  var Jt = new I(),
    Ze = 1,
    $e = 1,
    te = !1,
    $ = class {
      constructor(t, r = {}) {
        (t.canvas ||
          console.error("gl not passed as first argument to Geometry"),
          (this.gl = t),
          (this.attributes = r),
          (this.id = Ze++),
          (this.VAOs = {}),
          (this.drawRange = { start: 0, count: 0 }),
          (this.instancedCount = 0),
          this.gl.renderer.bindVertexArray(null),
          (this.gl.renderer.currentGeometry = null),
          (this.glState = this.gl.renderer.state));
        for (let i in r) this.addAttribute(i, r[i]);
      }
      addAttribute(t, r) {
        if (
          ((this.attributes[t] = r),
          (r.id = $e++),
          (r.size = r.size || 1),
          (r.type =
            r.type ||
            (r.data.constructor === Float32Array
              ? this.gl.FLOAT
              : r.data.constructor === Uint16Array
                ? this.gl.UNSIGNED_SHORT
                : this.gl.UNSIGNED_INT)),
          (r.target =
            t === "index"
              ? this.gl.ELEMENT_ARRAY_BUFFER
              : this.gl.ARRAY_BUFFER),
          (r.normalized = r.normalized || !1),
          (r.stride = r.stride || 0),
          (r.offset = r.offset || 0),
          (r.count =
            r.count ||
            (r.stride ? r.data.byteLength / r.stride : r.data.length / r.size)),
          (r.divisor = r.instanced || 0),
          (r.needsUpdate = !1),
          (r.usage = r.usage || this.gl.STATIC_DRAW),
          r.buffer || this.updateAttribute(r),
          r.divisor)
        ) {
          if (
            ((this.isInstanced = !0),
            this.instancedCount && this.instancedCount !== r.count * r.divisor)
          )
            return (
              console.warn(
                "geometry has multiple instanced buffers of different length",
              ),
              (this.instancedCount = Math.min(
                this.instancedCount,
                r.count * r.divisor,
              ))
            );
          this.instancedCount = r.count * r.divisor;
        } else
          t === "index"
            ? (this.drawRange.count = r.count)
            : this.attributes.index ||
              (this.drawRange.count = Math.max(this.drawRange.count, r.count));
      }
      updateAttribute(t) {
        let r = !t.buffer;
        (r && (t.buffer = this.gl.createBuffer()),
          this.glState.boundBuffer !== t.buffer &&
            (this.gl.bindBuffer(t.target, t.buffer),
            (this.glState.boundBuffer = t.buffer)),
          r
            ? this.gl.bufferData(t.target, t.data, t.usage)
            : this.gl.bufferSubData(t.target, 0, t.data),
          (t.needsUpdate = !1));
      }
      setIndex(t) {
        this.addAttribute("index", t);
      }
      setDrawRange(t, r) {
        ((this.drawRange.start = t), (this.drawRange.count = r));
      }
      setInstancedCount(t) {
        this.instancedCount = t;
      }
      createVAO(t) {
        ((this.VAOs[t.attributeOrder] = this.gl.renderer.createVertexArray()),
          this.gl.renderer.bindVertexArray(this.VAOs[t.attributeOrder]),
          this.bindAttributes(t));
      }
      bindAttributes(t) {
        (t.attributeLocations.forEach((r, { name: i, type: n }) => {
          if (!this.attributes[i]) {
            console.warn(`active attribute ${i} not being supplied`);
            return;
          }
          let a = this.attributes[i];
          (this.gl.bindBuffer(a.target, a.buffer),
            (this.glState.boundBuffer = a.buffer));
          let h = 1;
          (n === 35674 && (h = 2),
            n === 35675 && (h = 3),
            n === 35676 && (h = 4));
          let s = a.size / h,
            l = h === 1 ? 0 : h * h * 4,
            c = h === 1 ? 0 : h * 4;
          for (let f = 0; f < h; f++)
            (this.gl.vertexAttribPointer(
              r + f,
              s,
              a.type,
              a.normalized,
              a.stride + l,
              a.offset + f * c,
            ),
              this.gl.enableVertexAttribArray(r + f),
              this.gl.renderer.vertexAttribDivisor(r + f, a.divisor));
        }),
          this.attributes.index &&
            this.gl.bindBuffer(
              this.gl.ELEMENT_ARRAY_BUFFER,
              this.attributes.index.buffer,
            ));
      }
      draw({ program: t, mode: r = this.gl.TRIANGLES }) {
        var n;
        (this.gl.renderer.currentGeometry !==
          `${this.id}_${t.attributeOrder}` &&
          (this.VAOs[t.attributeOrder] || this.createVAO(t),
          this.gl.renderer.bindVertexArray(this.VAOs[t.attributeOrder]),
          (this.gl.renderer.currentGeometry = `${this.id}_${t.attributeOrder}`)),
          t.attributeLocations.forEach((a, { name: h }) => {
            let s = this.attributes[h];
            s.needsUpdate && this.updateAttribute(s);
          }));
        let i = 2;
        (((n = this.attributes.index) == null ? void 0 : n.type) ===
          this.gl.UNSIGNED_INT && (i = 4),
          this.isInstanced
            ? this.attributes.index
              ? this.gl.renderer.drawElementsInstanced(
                  r,
                  this.drawRange.count,
                  this.attributes.index.type,
                  this.attributes.index.offset + this.drawRange.start * i,
                  this.instancedCount,
                )
              : this.gl.renderer.drawArraysInstanced(
                  r,
                  this.drawRange.start,
                  this.drawRange.count,
                  this.instancedCount,
                )
            : this.attributes.index
              ? this.gl.drawElements(
                  r,
                  this.drawRange.count,
                  this.attributes.index.type,
                  this.attributes.index.offset + this.drawRange.start * i,
                )
              : this.gl.drawArrays(
                  r,
                  this.drawRange.start,
                  this.drawRange.count,
                ));
      }
      getPosition() {
        let t = this.attributes.position;
        if (t.data) return t;
        if (!te)
          return (
            console.warn("No position buffer data found to compute bounds"),
            (te = !0)
          );
      }
      computeBoundingBox(t) {
        t || (t = this.getPosition());
        let r = t.data,
          i = t.size;
        this.bounds ||
          (this.bounds = {
            min: new I(),
            max: new I(),
            center: new I(),
            scale: new I(),
            radius: 1 / 0,
          });
        let n = this.bounds.min,
          a = this.bounds.max,
          h = this.bounds.center,
          s = this.bounds.scale;
        (n.set(1 / 0), a.set(-1 / 0));
        for (let l = 0, c = r.length; l < c; l += i) {
          let f = r[l],
            d = r[l + 1],
            p = r[l + 2];
          ((n.x = Math.min(f, n.x)),
            (n.y = Math.min(d, n.y)),
            (n.z = Math.min(p, n.z)),
            (a.x = Math.max(f, a.x)),
            (a.y = Math.max(d, a.y)),
            (a.z = Math.max(p, a.z)));
        }
        (s.sub(a, n), h.add(n, a).divide(2));
      }
      computeBoundingSphere(t) {
        t || (t = this.getPosition());
        let r = t.data,
          i = t.size;
        this.bounds || this.computeBoundingBox(t);
        let n = 0;
        for (let a = 0, h = r.length; a < h; a += i)
          (Jt.fromArray(r, a),
            (n = Math.max(n, this.bounds.center.squaredDistance(Jt))));
        this.bounds.radius = Math.sqrt(n);
      }
      remove() {
        for (let t in this.VAOs)
          (this.gl.renderer.deleteVertexArray(this.VAOs[t]),
            delete this.VAOs[t]);
        for (let t in this.attributes)
          (this.gl.deleteBuffer(this.attributes[t].buffer),
            delete this.attributes[t]);
      }
    };
  var Ke = 1,
    ee = {},
    rt = class {
      constructor(
        t,
        {
          vertex: r,
          fragment: i,
          uniforms: n = {},
          transparent: a = !1,
          cullFace: h = t.BACK,
          frontFace: s = t.CCW,
          depthTest: l = !0,
          depthWrite: c = !0,
          depthFunc: f = t.LEQUAL,
        } = {},
      ) {
        (t.canvas ||
          console.error("gl not passed as first argument to Program"),
          (this.gl = t),
          (this.uniforms = n),
          (this.id = Ke++),
          r || console.warn("vertex shader not supplied"),
          i || console.warn("fragment shader not supplied"),
          (this.transparent = a),
          (this.cullFace = h),
          (this.frontFace = s),
          (this.depthTest = l),
          (this.depthWrite = c),
          (this.depthFunc = f),
          (this.blendFunc = {}),
          (this.blendEquation = {}),
          (this.stencilFunc = {}),
          (this.stencilOp = {}),
          this.transparent &&
            !this.blendFunc.src &&
            (this.gl.renderer.premultipliedAlpha
              ? this.setBlendFunc(this.gl.ONE, this.gl.ONE_MINUS_SRC_ALPHA)
              : this.setBlendFunc(
                  this.gl.SRC_ALPHA,
                  this.gl.ONE_MINUS_SRC_ALPHA,
                )),
          (this.vertexShader = t.createShader(t.VERTEX_SHADER)),
          (this.fragmentShader = t.createShader(t.FRAGMENT_SHADER)),
          (this.program = t.createProgram()),
          t.attachShader(this.program, this.vertexShader),
          t.attachShader(this.program, this.fragmentShader),
          this.setShaders({ vertex: r, fragment: i }));
      }
      setShaders({ vertex: t, fragment: r }) {
        if (
          (t &&
            (this.gl.shaderSource(this.vertexShader, t),
            this.gl.compileShader(this.vertexShader),
            this.gl.getShaderInfoLog(this.vertexShader) !== "" &&
              console.warn(`${this.gl.getShaderInfoLog(this.vertexShader)}
Vertex Shader
${re(t)}`)),
          r &&
            (this.gl.shaderSource(this.fragmentShader, r),
            this.gl.compileShader(this.fragmentShader),
            this.gl.getShaderInfoLog(this.fragmentShader) !== "" &&
              console.warn(`${this.gl.getShaderInfoLog(this.fragmentShader)}
Fragment Shader
${re(r)}`)),
          this.gl.linkProgram(this.program),
          !this.gl.getProgramParameter(this.program, this.gl.LINK_STATUS))
        )
          return console.warn(this.gl.getProgramInfoLog(this.program));
        this.uniformLocations = new Map();
        let i = this.gl.getProgramParameter(
          this.program,
          this.gl.ACTIVE_UNIFORMS,
        );
        for (let h = 0; h < i; h++) {
          let s = this.gl.getActiveUniform(this.program, h);
          this.uniformLocations.set(
            s,
            this.gl.getUniformLocation(this.program, s.name),
          );
          let l = s.name.match(/(\w+)/g);
          ((s.uniformName = l[0]), (s.nameComponents = l.slice(1)));
        }
        this.attributeLocations = new Map();
        let n = [],
          a = this.gl.getProgramParameter(
            this.program,
            this.gl.ACTIVE_ATTRIBUTES,
          );
        for (let h = 0; h < a; h++) {
          let s = this.gl.getActiveAttrib(this.program, h),
            l = this.gl.getAttribLocation(this.program, s.name);
          l !== -1 && ((n[l] = s.name), this.attributeLocations.set(s, l));
        }
        this.attributeOrder = n.join("");
      }
      setBlendFunc(t, r, i, n) {
        ((this.blendFunc.src = t),
          (this.blendFunc.dst = r),
          (this.blendFunc.srcAlpha = i),
          (this.blendFunc.dstAlpha = n),
          t && (this.transparent = !0));
      }
      setBlendEquation(t, r) {
        ((this.blendEquation.modeRGB = t), (this.blendEquation.modeAlpha = r));
      }
      setStencilFunc(t, r, i) {
        ((this.stencilRef = r),
          (this.stencilFunc.func = t),
          (this.stencilFunc.ref = r),
          (this.stencilFunc.mask = i));
      }
      setStencilOp(t, r, i) {
        ((this.stencilOp.stencilFail = t),
          (this.stencilOp.depthFail = r),
          (this.stencilOp.depthPass = i));
      }
      applyState() {
        (this.depthTest
          ? this.gl.renderer.enable(this.gl.DEPTH_TEST)
          : this.gl.renderer.disable(this.gl.DEPTH_TEST),
          this.cullFace
            ? this.gl.renderer.enable(this.gl.CULL_FACE)
            : this.gl.renderer.disable(this.gl.CULL_FACE),
          this.blendFunc.src
            ? this.gl.renderer.enable(this.gl.BLEND)
            : this.gl.renderer.disable(this.gl.BLEND),
          this.cullFace && this.gl.renderer.setCullFace(this.cullFace),
          this.gl.renderer.setFrontFace(this.frontFace),
          this.gl.renderer.setDepthMask(this.depthWrite),
          this.gl.renderer.setDepthFunc(this.depthFunc),
          this.blendFunc.src &&
            this.gl.renderer.setBlendFunc(
              this.blendFunc.src,
              this.blendFunc.dst,
              this.blendFunc.srcAlpha,
              this.blendFunc.dstAlpha,
            ),
          this.gl.renderer.setBlendEquation(
            this.blendEquation.modeRGB,
            this.blendEquation.modeAlpha,
          ),
          this.stencilFunc.func || this.stencilOp.stencilFail
            ? this.gl.renderer.enable(this.gl.STENCIL_TEST)
            : this.gl.renderer.disable(this.gl.STENCIL_TEST),
          this.gl.renderer.setStencilFunc(
            this.stencilFunc.func,
            this.stencilFunc.ref,
            this.stencilFunc.mask,
          ),
          this.gl.renderer.setStencilOp(
            this.stencilOp.stencilFail,
            this.stencilOp.depthFail,
            this.stencilOp.depthPass,
          ));
      }
      use({ flipFaces: t = !1 } = {}) {
        let r = -1;
        (this.gl.renderer.state.currentProgram === this.id ||
          (this.gl.useProgram(this.program),
          (this.gl.renderer.state.currentProgram = this.id)),
          this.uniformLocations.forEach((n, a) => {
            let h = this.uniforms[a.uniformName];
            for (let s of a.nameComponents) {
              if (!h) break;
              if (s in h) h = h[s];
              else {
                if (Array.isArray(h.value)) break;
                h = void 0;
                break;
              }
            }
            if (!h) return ie(`Active uniform ${a.name} has not been supplied`);
            if (h && h.value === void 0)
              return ie(`${a.name} uniform is missing a value parameter`);
            if (h.value.texture)
              return (
                (r = r + 1),
                h.value.update(r),
                _t(this.gl, a.type, n, r)
              );
            if (h.value.length && h.value[0].texture) {
              let s = [];
              return (
                h.value.forEach((l) => {
                  ((r = r + 1), l.update(r), s.push(r));
                }),
                _t(this.gl, a.type, n, s)
              );
            }
            _t(this.gl, a.type, n, h.value);
          }),
          this.applyState(),
          t &&
            this.gl.renderer.setFrontFace(
              this.frontFace === this.gl.CCW ? this.gl.CW : this.gl.CCW,
            ));
      }
      remove() {
        this.gl.deleteProgram(this.program);
      }
    };
  function _t(e, t, r, i) {
    i = i.length ? Je(i) : i;
    let n = e.renderer.state.uniformLocations.get(r);
    if (i.length)
      if (n === void 0 || n.length !== i.length)
        e.renderer.state.uniformLocations.set(r, i.slice(0));
      else {
        if (tr(n, i)) return;
        (n.set ? n.set(i) : er(n, i),
          e.renderer.state.uniformLocations.set(r, n));
      }
    else {
      if (n === i) return;
      e.renderer.state.uniformLocations.set(r, i);
    }
    switch (t) {
      case 5126:
        return i.length ? e.uniform1fv(r, i) : e.uniform1f(r, i);
      case 35664:
        return e.uniform2fv(r, i);
      case 35665:
        return e.uniform3fv(r, i);
      case 35666:
        return e.uniform4fv(r, i);
      case 35670:
      case 5124:
      case 35678:
      case 36306:
      case 35680:
      case 36289:
        return i.length ? e.uniform1iv(r, i) : e.uniform1i(r, i);
      case 35671:
      case 35667:
        return e.uniform2iv(r, i);
      case 35672:
      case 35668:
        return e.uniform3iv(r, i);
      case 35673:
      case 35669:
        return e.uniform4iv(r, i);
      case 35674:
        return e.uniformMatrix2fv(r, !1, i);
      case 35675:
        return e.uniformMatrix3fv(r, !1, i);
      case 35676:
        return e.uniformMatrix4fv(r, !1, i);
    }
  }
  function re(e) {
    let t = e.split(`
`);
    for (let r = 0; r < t.length; r++) t[r] = r + 1 + ": " + t[r];
    return t.join(`
`);
  }
  function Je(e) {
    let t = e.length,
      r = e[0].length;
    if (r === void 0) return e;
    let i = t * r,
      n = ee[i];
    n || (ee[i] = n = new Float32Array(i));
    for (let a = 0; a < t; a++) n.set(e[a], a * r);
    return n;
  }
  function tr(e, t) {
    if (e.length !== t.length) return !1;
    for (let r = 0, i = e.length; r < i; r++) if (e[r] !== t[r]) return !1;
    return !0;
  }
  function er(e, t) {
    for (let r = 0, i = e.length; r < i; r++) e[r] = t[r];
  }
  var bt = 0;
  function ie(e) {
    bt > 100 ||
      (console.warn(e),
      bt++,
      bt > 100 &&
        console.warn("More than 100 program warnings - stopping logs."));
  }
  var zt = new I(),
    rr = 1,
    ft = class {
      constructor({
        canvas: t = document.createElement("canvas"),
        width: r = 300,
        height: i = 150,
        dpr: n = 1,
        alpha: a = !1,
        depth: h = !0,
        stencil: s = !1,
        antialias: l = !1,
        premultipliedAlpha: c = !1,
        preserveDrawingBuffer: f = !1,
        powerPreference: d = "default",
        autoClear: p = !0,
        webgl: u = 2,
      } = {}) {
        let m = {
          alpha: a,
          depth: h,
          stencil: s,
          antialias: l,
          premultipliedAlpha: c,
          preserveDrawingBuffer: f,
          powerPreference: d,
        };
        ((this.dpr = n),
          (this.alpha = a),
          (this.color = !0),
          (this.depth = h),
          (this.stencil = s),
          (this.premultipliedAlpha = c),
          (this.autoClear = p),
          (this.id = rr++),
          u === 2 && (this.gl = t.getContext("webgl2", m)),
          (this.isWebgl2 = !!this.gl),
          this.gl || (this.gl = t.getContext("webgl", m)),
          this.gl || console.error("unable to create webgl context"),
          (this.gl.renderer = this),
          this.setSize(r, i),
          (this.state = {}),
          (this.state.blendFunc = { src: this.gl.ONE, dst: this.gl.ZERO }),
          (this.state.blendEquation = { modeRGB: this.gl.FUNC_ADD }),
          (this.state.cullFace = !1),
          (this.state.frontFace = this.gl.CCW),
          (this.state.depthMask = !0),
          (this.state.depthFunc = this.gl.LEQUAL),
          (this.state.premultiplyAlpha = !1),
          (this.state.flipY = !1),
          (this.state.unpackAlignment = 4),
          (this.state.framebuffer = null),
          (this.state.viewport = { x: 0, y: 0, width: null, height: null }),
          (this.state.textureUnits = []),
          (this.state.activeTextureUnit = 0),
          (this.state.boundBuffer = null),
          (this.state.uniformLocations = new Map()),
          (this.state.currentProgram = null),
          (this.extensions = {}),
          this.isWebgl2
            ? (this.getExtension("EXT_color_buffer_float"),
              this.getExtension("OES_texture_float_linear"))
            : (this.getExtension("OES_texture_float"),
              this.getExtension("OES_texture_float_linear"),
              this.getExtension("OES_texture_half_float"),
              this.getExtension("OES_texture_half_float_linear"),
              this.getExtension("OES_element_index_uint"),
              this.getExtension("OES_standard_derivatives"),
              this.getExtension("EXT_sRGB"),
              this.getExtension("WEBGL_depth_texture"),
              this.getExtension("WEBGL_draw_buffers")),
          this.getExtension("WEBGL_compressed_texture_astc"),
          this.getExtension("EXT_texture_compression_bptc"),
          this.getExtension("WEBGL_compressed_texture_s3tc"),
          this.getExtension("WEBGL_compressed_texture_etc1"),
          this.getExtension("WEBGL_compressed_texture_pvrtc"),
          this.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc"),
          (this.vertexAttribDivisor = this.getExtension(
            "ANGLE_instanced_arrays",
            "vertexAttribDivisor",
            "vertexAttribDivisorANGLE",
          )),
          (this.drawArraysInstanced = this.getExtension(
            "ANGLE_instanced_arrays",
            "drawArraysInstanced",
            "drawArraysInstancedANGLE",
          )),
          (this.drawElementsInstanced = this.getExtension(
            "ANGLE_instanced_arrays",
            "drawElementsInstanced",
            "drawElementsInstancedANGLE",
          )),
          (this.createVertexArray = this.getExtension(
            "OES_vertex_array_object",
            "createVertexArray",
            "createVertexArrayOES",
          )),
          (this.bindVertexArray = this.getExtension(
            "OES_vertex_array_object",
            "bindVertexArray",
            "bindVertexArrayOES",
          )),
          (this.deleteVertexArray = this.getExtension(
            "OES_vertex_array_object",
            "deleteVertexArray",
            "deleteVertexArrayOES",
          )),
          (this.drawBuffers = this.getExtension(
            "WEBGL_draw_buffers",
            "drawBuffers",
            "drawBuffersWEBGL",
          )),
          (this.parameters = {}),
          (this.parameters.maxTextureUnits = this.gl.getParameter(
            this.gl.MAX_COMBINED_TEXTURE_IMAGE_UNITS,
          )),
          (this.parameters.maxAnisotropy = this.getExtension(
            "EXT_texture_filter_anisotropic",
          )
            ? this.gl.getParameter(
                this.getExtension("EXT_texture_filter_anisotropic")
                  .MAX_TEXTURE_MAX_ANISOTROPY_EXT,
              )
            : 0));
      }
      setSize(t, r) {
        ((this.width = t),
          (this.height = r),
          (this.gl.canvas.width = t * this.dpr),
          (this.gl.canvas.height = r * this.dpr),
          this.gl.canvas.style &&
            Object.assign(this.gl.canvas.style, {
              width: t + "px",
              height: r + "px",
            }));
      }
      setViewport(t, r, i = 0, n = 0) {
        (this.state.viewport.width === t && this.state.viewport.height === r) ||
          ((this.state.viewport.width = t),
          (this.state.viewport.height = r),
          (this.state.viewport.x = i),
          (this.state.viewport.y = n),
          this.gl.viewport(i, n, t, r));
      }
      setScissor(t, r, i = 0, n = 0) {
        this.gl.scissor(i, n, t, r);
      }
      enable(t) {
        this.state[t] !== !0 && (this.gl.enable(t), (this.state[t] = !0));
      }
      disable(t) {
        this.state[t] !== !1 && (this.gl.disable(t), (this.state[t] = !1));
      }
      setBlendFunc(t, r, i, n) {
        (this.state.blendFunc.src === t &&
          this.state.blendFunc.dst === r &&
          this.state.blendFunc.srcAlpha === i &&
          this.state.blendFunc.dstAlpha === n) ||
          ((this.state.blendFunc.src = t),
          (this.state.blendFunc.dst = r),
          (this.state.blendFunc.srcAlpha = i),
          (this.state.blendFunc.dstAlpha = n),
          i !== void 0
            ? this.gl.blendFuncSeparate(t, r, i, n)
            : this.gl.blendFunc(t, r));
      }
      setBlendEquation(t, r) {
        ((t = t || this.gl.FUNC_ADD),
          !(
            this.state.blendEquation.modeRGB === t &&
            this.state.blendEquation.modeAlpha === r
          ) &&
            ((this.state.blendEquation.modeRGB = t),
            (this.state.blendEquation.modeAlpha = r),
            r !== void 0
              ? this.gl.blendEquationSeparate(t, r)
              : this.gl.blendEquation(t)));
      }
      setCullFace(t) {
        this.state.cullFace !== t &&
          ((this.state.cullFace = t), this.gl.cullFace(t));
      }
      setFrontFace(t) {
        this.state.frontFace !== t &&
          ((this.state.frontFace = t), this.gl.frontFace(t));
      }
      setDepthMask(t) {
        this.state.depthMask !== t &&
          ((this.state.depthMask = t), this.gl.depthMask(t));
      }
      setDepthFunc(t) {
        this.state.depthFunc !== t &&
          ((this.state.depthFunc = t), this.gl.depthFunc(t));
      }
      setStencilMask(t) {
        this.state.stencilMask !== t &&
          ((this.state.stencilMask = t), this.gl.stencilMask(t));
      }
      setStencilFunc(t, r, i) {
        (this.state.stencilFunc === t &&
          this.state.stencilRef === r &&
          this.state.stencilFuncMask === i) ||
          ((this.state.stencilFunc = t || this.gl.ALWAYS),
          (this.state.stencilRef = r || 0),
          (this.state.stencilFuncMask = i || 0),
          this.gl.stencilFunc(t || this.gl.ALWAYS, r || 0, i || 0));
      }
      setStencilOp(t, r, i) {
        (this.state.stencilFail === t &&
          this.state.stencilDepthFail === r &&
          this.state.stencilDepthPass === i) ||
          ((this.state.stencilFail = t),
          (this.state.stencilDepthFail = r),
          (this.state.stencilDepthPass = i),
          this.gl.stencilOp(t, r, i));
      }
      activeTexture(t) {
        this.state.activeTextureUnit !== t &&
          ((this.state.activeTextureUnit = t),
          this.gl.activeTexture(this.gl.TEXTURE0 + t));
      }
      bindFramebuffer({
        target: t = this.gl.FRAMEBUFFER,
        buffer: r = null,
      } = {}) {
        this.state.framebuffer !== r &&
          ((this.state.framebuffer = r), this.gl.bindFramebuffer(t, r));
      }
      getExtension(t, r, i) {
        return r && this.gl[r]
          ? this.gl[r].bind(this.gl)
          : (this.extensions[t] ||
              (this.extensions[t] = this.gl.getExtension(t)),
            r
              ? this.extensions[t]
                ? this.extensions[t][i].bind(this.extensions[t])
                : null
              : this.extensions[t]);
      }
      sortOpaque(t, r) {
        return t.renderOrder !== r.renderOrder
          ? t.renderOrder - r.renderOrder
          : t.program.id !== r.program.id
            ? t.program.id - r.program.id
            : t.zDepth !== r.zDepth
              ? t.zDepth - r.zDepth
              : r.id - t.id;
      }
      sortTransparent(t, r) {
        return t.renderOrder !== r.renderOrder
          ? t.renderOrder - r.renderOrder
          : t.zDepth !== r.zDepth
            ? r.zDepth - t.zDepth
            : r.id - t.id;
      }
      sortUI(t, r) {
        return t.renderOrder !== r.renderOrder
          ? t.renderOrder - r.renderOrder
          : t.program.id !== r.program.id
            ? t.program.id - r.program.id
            : r.id - t.id;
      }
      getRenderList({ scene: t, camera: r, frustumCull: i, sort: n }) {
        let a = [];
        if (
          (r && i && r.updateFrustum(),
          t.traverse((h) => {
            if (!h.visible) return !0;
            h.draw &&
              ((i && h.frustumCulled && r && !r.frustumIntersectsMesh(h)) ||
                a.push(h));
          }),
          n)
        ) {
          let h = [],
            s = [],
            l = [];
          (a.forEach((c) => {
            (c.program.transparent
              ? c.program.depthTest
                ? s.push(c)
                : l.push(c)
              : h.push(c),
              (c.zDepth = 0),
              !(c.renderOrder !== 0 || !c.program.depthTest || !r) &&
                (c.worldMatrix.getTranslation(zt),
                zt.applyMatrix4(r.projectionViewMatrix),
                (c.zDepth = zt.z)));
          }),
            h.sort(this.sortOpaque),
            s.sort(this.sortTransparent),
            l.sort(this.sortUI),
            (a = h.concat(s, l)));
        }
        return a;
      }
      render({
        scene: t,
        camera: r,
        target: i = null,
        update: n = !0,
        sort: a = !0,
        frustumCull: h = !0,
        clear: s,
      }) {
        (i === null
          ? (this.bindFramebuffer(),
            this.setViewport(this.width * this.dpr, this.height * this.dpr))
          : (this.bindFramebuffer(i), this.setViewport(i.width, i.height)),
          (s || (this.autoClear && s !== !1)) &&
            (this.depth &&
              (!i || i.depth) &&
              (this.enable(this.gl.DEPTH_TEST), this.setDepthMask(!0)),
            (this.stencil || !i || i.stencil) &&
              (this.enable(this.gl.STENCIL_TEST), this.setStencilMask(255)),
            this.gl.clear(
              (this.color ? this.gl.COLOR_BUFFER_BIT : 0) |
                (this.depth ? this.gl.DEPTH_BUFFER_BIT : 0) |
                (this.stencil ? this.gl.STENCIL_BUFFER_BIT : 0),
            )),
          n && t.updateMatrixWorld(),
          r && r.updateMatrixWorld(),
          this.getRenderList({
            scene: t,
            camera: r,
            frustumCull: h,
            sort: a,
          }).forEach((c) => {
            c.draw({ camera: r });
          }));
      }
    };
  function ne(e, t) {
    return ((e[0] = t[0]), (e[1] = t[1]), (e[2] = t[2]), (e[3] = t[3]), e);
  }
  function se(e, t, r, i, n) {
    return ((e[0] = t), (e[1] = r), (e[2] = i), (e[3] = n), e);
  }
  function ae(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = r * r + i * i + n * n + a * a;
    return (
      h > 0 && (h = 1 / Math.sqrt(h)),
      (e[0] = r * h),
      (e[1] = i * h),
      (e[2] = n * h),
      (e[3] = a * h),
      e
    );
  }
  function he(e, t) {
    return e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + e[3] * t[3];
  }
  function le(e) {
    return ((e[0] = 0), (e[1] = 0), (e[2] = 0), (e[3] = 1), e);
  }
  function oe(e, t, r) {
    r = r * 0.5;
    let i = Math.sin(r);
    return (
      (e[0] = i * t[0]),
      (e[1] = i * t[1]),
      (e[2] = i * t[2]),
      (e[3] = Math.cos(r)),
      e
    );
  }
  function St(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = r[0],
      l = r[1],
      c = r[2],
      f = r[3];
    return (
      (e[0] = i * f + h * s + n * c - a * l),
      (e[1] = n * f + h * l + a * s - i * c),
      (e[2] = a * f + h * c + i * l - n * s),
      (e[3] = h * f - i * s - n * l - a * c),
      e
    );
  }
  function ce(e, t, r) {
    r *= 0.5;
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = Math.sin(r),
      l = Math.cos(r);
    return (
      (e[0] = i * l + h * s),
      (e[1] = n * l + a * s),
      (e[2] = a * l - n * s),
      (e[3] = h * l - i * s),
      e
    );
  }
  function fe(e, t, r) {
    r *= 0.5;
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = Math.sin(r),
      l = Math.cos(r);
    return (
      (e[0] = i * l - a * s),
      (e[1] = n * l + h * s),
      (e[2] = a * l + i * s),
      (e[3] = h * l - n * s),
      e
    );
  }
  function de(e, t, r) {
    r *= 0.5;
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = Math.sin(r),
      l = Math.cos(r);
    return (
      (e[0] = i * l + n * s),
      (e[1] = n * l - i * s),
      (e[2] = a * l + h * s),
      (e[3] = h * l - a * s),
      e
    );
  }
  function pe(e, t, r, i) {
    let n = t[0],
      a = t[1],
      h = t[2],
      s = t[3],
      l = r[0],
      c = r[1],
      f = r[2],
      d = r[3],
      p,
      u,
      m,
      g,
      x;
    return (
      (u = n * l + a * c + h * f + s * d),
      u < 0 && ((u = -u), (l = -l), (c = -c), (f = -f), (d = -d)),
      1 - u > 1e-6
        ? ((p = Math.acos(u)),
          (m = Math.sin(p)),
          (g = Math.sin((1 - i) * p) / m),
          (x = Math.sin(i * p) / m))
        : ((g = 1 - i), (x = i)),
      (e[0] = g * n + x * l),
      (e[1] = g * a + x * c),
      (e[2] = g * h + x * f),
      (e[3] = g * s + x * d),
      e
    );
  }
  function ue(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = r * r + i * i + n * n + a * a,
      s = h ? 1 / h : 0;
    return (
      (e[0] = -r * s),
      (e[1] = -i * s),
      (e[2] = -n * s),
      (e[3] = a * s),
      e
    );
  }
  function me(e, t) {
    return ((e[0] = -t[0]), (e[1] = -t[1]), (e[2] = -t[2]), (e[3] = t[3]), e);
  }
  function ge(e, t) {
    let r = t[0] + t[4] + t[8],
      i;
    if (r > 0)
      ((i = Math.sqrt(r + 1)),
        (e[3] = 0.5 * i),
        (i = 0.5 / i),
        (e[0] = (t[5] - t[7]) * i),
        (e[1] = (t[6] - t[2]) * i),
        (e[2] = (t[1] - t[3]) * i));
    else {
      let n = 0;
      (t[4] > t[0] && (n = 1), t[8] > t[n * 3 + n] && (n = 2));
      let a = (n + 1) % 3,
        h = (n + 2) % 3;
      ((i = Math.sqrt(t[n * 3 + n] - t[a * 3 + a] - t[h * 3 + h] + 1)),
        (e[n] = 0.5 * i),
        (i = 0.5 / i),
        (e[3] = (t[a * 3 + h] - t[h * 3 + a]) * i),
        (e[a] = (t[a * 3 + n] + t[n * 3 + a]) * i),
        (e[h] = (t[h * 3 + n] + t[n * 3 + h]) * i));
    }
    return e;
  }
  function xe(e, t, r = "YXZ") {
    let i = Math.sin(t[0] * 0.5),
      n = Math.cos(t[0] * 0.5),
      a = Math.sin(t[1] * 0.5),
      h = Math.cos(t[1] * 0.5),
      s = Math.sin(t[2] * 0.5),
      l = Math.cos(t[2] * 0.5);
    return (
      r === "XYZ"
        ? ((e[0] = i * h * l + n * a * s),
          (e[1] = n * a * l - i * h * s),
          (e[2] = n * h * s + i * a * l),
          (e[3] = n * h * l - i * a * s))
        : r === "YXZ"
          ? ((e[0] = i * h * l + n * a * s),
            (e[1] = n * a * l - i * h * s),
            (e[2] = n * h * s - i * a * l),
            (e[3] = n * h * l + i * a * s))
          : r === "ZXY"
            ? ((e[0] = i * h * l - n * a * s),
              (e[1] = n * a * l + i * h * s),
              (e[2] = n * h * s + i * a * l),
              (e[3] = n * h * l - i * a * s))
            : r === "ZYX"
              ? ((e[0] = i * h * l - n * a * s),
                (e[1] = n * a * l + i * h * s),
                (e[2] = n * h * s - i * a * l),
                (e[3] = n * h * l + i * a * s))
              : r === "YZX"
                ? ((e[0] = i * h * l + n * a * s),
                  (e[1] = n * a * l + i * h * s),
                  (e[2] = n * h * s - i * a * l),
                  (e[3] = n * h * l - i * a * s))
                : r === "XZY" &&
                  ((e[0] = i * h * l - n * a * s),
                  (e[1] = n * a * l - i * h * s),
                  (e[2] = n * h * s + i * a * l),
                  (e[3] = n * h * l + i * a * s)),
      e
    );
  }
  var ve = ne,
    ye = se;
  var Me = he;
  var we = ae;
  var xt = class extends Array {
    constructor(t = 0, r = 0, i = 0, n = 1) {
      (super(t, r, i, n), (this.onChange = () => {}), (this._target = this));
      let a = ["0", "1", "2", "3"];
      return new Proxy(this, {
        set(h, s) {
          let l = Reflect.set(...arguments);
          return (l && a.includes(s) && h.onChange(), l);
        },
      });
    }
    get x() {
      return this[0];
    }
    get y() {
      return this[1];
    }
    get z() {
      return this[2];
    }
    get w() {
      return this[3];
    }
    set x(t) {
      ((this._target[0] = t), this.onChange());
    }
    set y(t) {
      ((this._target[1] = t), this.onChange());
    }
    set z(t) {
      ((this._target[2] = t), this.onChange());
    }
    set w(t) {
      ((this._target[3] = t), this.onChange());
    }
    identity() {
      return (le(this._target), this.onChange(), this);
    }
    set(t, r, i, n) {
      return t.length
        ? this.copy(t)
        : (ye(this._target, t, r, i, n), this.onChange(), this);
    }
    rotateX(t) {
      return (ce(this._target, this._target, t), this.onChange(), this);
    }
    rotateY(t) {
      return (fe(this._target, this._target, t), this.onChange(), this);
    }
    rotateZ(t) {
      return (de(this._target, this._target, t), this.onChange(), this);
    }
    inverse(t = this._target) {
      return (ue(this._target, t), this.onChange(), this);
    }
    conjugate(t = this._target) {
      return (me(this._target, t), this.onChange(), this);
    }
    copy(t) {
      return (ve(this._target, t), this.onChange(), this);
    }
    normalize(t = this._target) {
      return (we(this._target, t), this.onChange(), this);
    }
    multiply(t, r) {
      return (
        r ? St(this._target, t, r) : St(this._target, this._target, t),
        this.onChange(),
        this
      );
    }
    dot(t) {
      return Me(this._target, t);
    }
    fromMatrix3(t) {
      return (ge(this._target, t), this.onChange(), this);
    }
    fromEuler(t, r) {
      return (xe(this._target, t, t.order), r || this.onChange(), this);
    }
    fromAxisAngle(t, r) {
      return (oe(this._target, t, r), this.onChange(), this);
    }
    slerp(t, r) {
      return (pe(this._target, this._target, t, r), this.onChange(), this);
    }
    fromArray(t, r = 0) {
      return (
        (this._target[0] = t[r]),
        (this._target[1] = t[r + 1]),
        (this._target[2] = t[r + 2]),
        (this._target[3] = t[r + 3]),
        this.onChange(),
        this
      );
    }
    toArray(t = [], r = 0) {
      return (
        (t[r] = this[0]),
        (t[r + 1] = this[1]),
        (t[r + 2] = this[2]),
        (t[r + 3] = this[3]),
        t
      );
    }
  };
  var sr = 1e-6;
  function Fe(e, t) {
    return (
      (e[0] = t[0]),
      (e[1] = t[1]),
      (e[2] = t[2]),
      (e[3] = t[3]),
      (e[4] = t[4]),
      (e[5] = t[5]),
      (e[6] = t[6]),
      (e[7] = t[7]),
      (e[8] = t[8]),
      (e[9] = t[9]),
      (e[10] = t[10]),
      (e[11] = t[11]),
      (e[12] = t[12]),
      (e[13] = t[13]),
      (e[14] = t[14]),
      (e[15] = t[15]),
      e
    );
  }
  function Ae(e, t, r, i, n, a, h, s, l, c, f, d, p, u, m, g, x) {
    return (
      (e[0] = t),
      (e[1] = r),
      (e[2] = i),
      (e[3] = n),
      (e[4] = a),
      (e[5] = h),
      (e[6] = s),
      (e[7] = l),
      (e[8] = c),
      (e[9] = f),
      (e[10] = d),
      (e[11] = p),
      (e[12] = u),
      (e[13] = m),
      (e[14] = g),
      (e[15] = x),
      e
    );
  }
  function Ee(e) {
    return (
      (e[0] = 1),
      (e[1] = 0),
      (e[2] = 0),
      (e[3] = 0),
      (e[4] = 0),
      (e[5] = 1),
      (e[6] = 0),
      (e[7] = 0),
      (e[8] = 0),
      (e[9] = 0),
      (e[10] = 1),
      (e[11] = 0),
      (e[12] = 0),
      (e[13] = 0),
      (e[14] = 0),
      (e[15] = 1),
      e
    );
  }
  function _e(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = t[4],
      s = t[5],
      l = t[6],
      c = t[7],
      f = t[8],
      d = t[9],
      p = t[10],
      u = t[11],
      m = t[12],
      g = t[13],
      x = t[14],
      v = t[15],
      b = r * s - i * h,
      F = r * l - n * h,
      _ = r * c - a * h,
      S = i * l - n * s,
      z = i * c - a * s,
      R = n * c - a * l,
      k = f * g - d * m,
      D = f * x - p * m,
      B = f * v - u * m,
      U = d * x - p * g,
      W = d * v - u * g,
      q = p * v - u * x,
      T = b * q - F * W + _ * U + S * B - z * D + R * k;
    return T
      ? ((T = 1 / T),
        (e[0] = (s * q - l * W + c * U) * T),
        (e[1] = (n * W - i * q - a * U) * T),
        (e[2] = (g * R - x * z + v * S) * T),
        (e[3] = (p * z - d * R - u * S) * T),
        (e[4] = (l * B - h * q - c * D) * T),
        (e[5] = (r * q - n * B + a * D) * T),
        (e[6] = (x * _ - m * R - v * F) * T),
        (e[7] = (f * R - p * _ + u * F) * T),
        (e[8] = (h * W - s * B + c * k) * T),
        (e[9] = (i * B - r * W - a * k) * T),
        (e[10] = (m * z - g * _ + v * b) * T),
        (e[11] = (d * _ - f * z - u * b) * T),
        (e[12] = (s * D - h * U - l * k) * T),
        (e[13] = (r * U - i * D + n * k) * T),
        (e[14] = (g * F - m * S - x * b) * T),
        (e[15] = (f * S - d * F + p * b) * T),
        e)
      : null;
  }
  function Ct(e) {
    let t = e[0],
      r = e[1],
      i = e[2],
      n = e[3],
      a = e[4],
      h = e[5],
      s = e[6],
      l = e[7],
      c = e[8],
      f = e[9],
      d = e[10],
      p = e[11],
      u = e[12],
      m = e[13],
      g = e[14],
      x = e[15],
      v = t * h - r * a,
      b = t * s - i * a,
      F = t * l - n * a,
      _ = r * s - i * h,
      S = r * l - n * h,
      z = i * l - n * s,
      R = c * m - f * u,
      k = c * g - d * u,
      D = c * x - p * u,
      B = f * g - d * m,
      U = f * x - p * m,
      W = d * x - p * g;
    return v * W - b * U + F * B + _ * D - S * k + z * R;
  }
  function Ot(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = t[4],
      l = t[5],
      c = t[6],
      f = t[7],
      d = t[8],
      p = t[9],
      u = t[10],
      m = t[11],
      g = t[12],
      x = t[13],
      v = t[14],
      b = t[15],
      F = r[0],
      _ = r[1],
      S = r[2],
      z = r[3];
    return (
      (e[0] = F * i + _ * s + S * d + z * g),
      (e[1] = F * n + _ * l + S * p + z * x),
      (e[2] = F * a + _ * c + S * u + z * v),
      (e[3] = F * h + _ * f + S * m + z * b),
      (F = r[4]),
      (_ = r[5]),
      (S = r[6]),
      (z = r[7]),
      (e[4] = F * i + _ * s + S * d + z * g),
      (e[5] = F * n + _ * l + S * p + z * x),
      (e[6] = F * a + _ * c + S * u + z * v),
      (e[7] = F * h + _ * f + S * m + z * b),
      (F = r[8]),
      (_ = r[9]),
      (S = r[10]),
      (z = r[11]),
      (e[8] = F * i + _ * s + S * d + z * g),
      (e[9] = F * n + _ * l + S * p + z * x),
      (e[10] = F * a + _ * c + S * u + z * v),
      (e[11] = F * h + _ * f + S * m + z * b),
      (F = r[12]),
      (_ = r[13]),
      (S = r[14]),
      (z = r[15]),
      (e[12] = F * i + _ * s + S * d + z * g),
      (e[13] = F * n + _ * l + S * p + z * x),
      (e[14] = F * a + _ * c + S * u + z * v),
      (e[15] = F * h + _ * f + S * m + z * b),
      e
    );
  }
  function be(e, t, r) {
    let i = r[0],
      n = r[1],
      a = r[2],
      h,
      s,
      l,
      c,
      f,
      d,
      p,
      u,
      m,
      g,
      x,
      v;
    return (
      t === e
        ? ((e[12] = t[0] * i + t[4] * n + t[8] * a + t[12]),
          (e[13] = t[1] * i + t[5] * n + t[9] * a + t[13]),
          (e[14] = t[2] * i + t[6] * n + t[10] * a + t[14]),
          (e[15] = t[3] * i + t[7] * n + t[11] * a + t[15]))
        : ((h = t[0]),
          (s = t[1]),
          (l = t[2]),
          (c = t[3]),
          (f = t[4]),
          (d = t[5]),
          (p = t[6]),
          (u = t[7]),
          (m = t[8]),
          (g = t[9]),
          (x = t[10]),
          (v = t[11]),
          (e[0] = h),
          (e[1] = s),
          (e[2] = l),
          (e[3] = c),
          (e[4] = f),
          (e[5] = d),
          (e[6] = p),
          (e[7] = u),
          (e[8] = m),
          (e[9] = g),
          (e[10] = x),
          (e[11] = v),
          (e[12] = h * i + f * n + m * a + t[12]),
          (e[13] = s * i + d * n + g * a + t[13]),
          (e[14] = l * i + p * n + x * a + t[14]),
          (e[15] = c * i + u * n + v * a + t[15])),
      e
    );
  }
  function ze(e, t, r) {
    let i = r[0],
      n = r[1],
      a = r[2];
    return (
      (e[0] = t[0] * i),
      (e[1] = t[1] * i),
      (e[2] = t[2] * i),
      (e[3] = t[3] * i),
      (e[4] = t[4] * n),
      (e[5] = t[5] * n),
      (e[6] = t[6] * n),
      (e[7] = t[7] * n),
      (e[8] = t[8] * a),
      (e[9] = t[9] * a),
      (e[10] = t[10] * a),
      (e[11] = t[11] * a),
      (e[12] = t[12]),
      (e[13] = t[13]),
      (e[14] = t[14]),
      (e[15] = t[15]),
      e
    );
  }
  function Se(e, t, r, i) {
    let n = i[0],
      a = i[1],
      h = i[2],
      s = Math.hypot(n, a, h),
      l,
      c,
      f,
      d,
      p,
      u,
      m,
      g,
      x,
      v,
      b,
      F,
      _,
      S,
      z,
      R,
      k,
      D,
      B,
      U,
      W,
      q,
      T,
      et;
    return Math.abs(s) < sr
      ? null
      : ((s = 1 / s),
        (n *= s),
        (a *= s),
        (h *= s),
        (l = Math.sin(r)),
        (c = Math.cos(r)),
        (f = 1 - c),
        (d = t[0]),
        (p = t[1]),
        (u = t[2]),
        (m = t[3]),
        (g = t[4]),
        (x = t[5]),
        (v = t[6]),
        (b = t[7]),
        (F = t[8]),
        (_ = t[9]),
        (S = t[10]),
        (z = t[11]),
        (R = n * n * f + c),
        (k = a * n * f + h * l),
        (D = h * n * f - a * l),
        (B = n * a * f - h * l),
        (U = a * a * f + c),
        (W = h * a * f + n * l),
        (q = n * h * f + a * l),
        (T = a * h * f - n * l),
        (et = h * h * f + c),
        (e[0] = d * R + g * k + F * D),
        (e[1] = p * R + x * k + _ * D),
        (e[2] = u * R + v * k + S * D),
        (e[3] = m * R + b * k + z * D),
        (e[4] = d * B + g * U + F * W),
        (e[5] = p * B + x * U + _ * W),
        (e[6] = u * B + v * U + S * W),
        (e[7] = m * B + b * U + z * W),
        (e[8] = d * q + g * T + F * et),
        (e[9] = p * q + x * T + _ * et),
        (e[10] = u * q + v * T + S * et),
        (e[11] = m * q + b * T + z * et),
        t !== e &&
          ((e[12] = t[12]), (e[13] = t[13]), (e[14] = t[14]), (e[15] = t[15])),
        e);
  }
  function Ce(e, t) {
    return ((e[0] = t[12]), (e[1] = t[13]), (e[2] = t[14]), e);
  }
  function Tt(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[4],
      h = t[5],
      s = t[6],
      l = t[8],
      c = t[9],
      f = t[10];
    return (
      (e[0] = Math.hypot(r, i, n)),
      (e[1] = Math.hypot(a, h, s)),
      (e[2] = Math.hypot(l, c, f)),
      e
    );
  }
  function Oe(e) {
    let t = e[0],
      r = e[1],
      i = e[2],
      n = e[4],
      a = e[5],
      h = e[6],
      s = e[8],
      l = e[9],
      c = e[10],
      f = t * t + r * r + i * i,
      d = n * n + a * a + h * h,
      p = s * s + l * l + c * c;
    return Math.sqrt(Math.max(f, d, p));
  }
  var Pt = (function () {
    let e = [1, 1, 1];
    return function (t, r) {
      let i = e;
      Tt(i, r);
      let n = 1 / i[0],
        a = 1 / i[1],
        h = 1 / i[2],
        s = r[0] * n,
        l = r[1] * a,
        c = r[2] * h,
        f = r[4] * n,
        d = r[5] * a,
        p = r[6] * h,
        u = r[8] * n,
        m = r[9] * a,
        g = r[10] * h,
        x = s + d + g,
        v = 0;
      return (
        x > 0
          ? ((v = Math.sqrt(x + 1) * 2),
            (t[3] = 0.25 * v),
            (t[0] = (p - m) / v),
            (t[1] = (u - c) / v),
            (t[2] = (l - f) / v))
          : s > d && s > g
            ? ((v = Math.sqrt(1 + s - d - g) * 2),
              (t[3] = (p - m) / v),
              (t[0] = 0.25 * v),
              (t[1] = (l + f) / v),
              (t[2] = (u + c) / v))
            : d > g
              ? ((v = Math.sqrt(1 + d - s - g) * 2),
                (t[3] = (u - c) / v),
                (t[0] = (l + f) / v),
                (t[1] = 0.25 * v),
                (t[2] = (p + m) / v))
              : ((v = Math.sqrt(1 + g - s - d) * 2),
                (t[3] = (l - f) / v),
                (t[0] = (u + c) / v),
                (t[1] = (p + m) / v),
                (t[2] = 0.25 * v)),
        t
      );
    };
  })();
  function Te(e, t, r, i) {
    let n = ht([e[0], e[1], e[2]]),
      a = ht([e[4], e[5], e[6]]),
      h = ht([e[8], e[9], e[10]]);
    (Ct(e) < 0 && (n = -n), (r[0] = e[12]), (r[1] = e[13]), (r[2] = e[14]));
    let l = e.slice(),
      c = 1 / n,
      f = 1 / a,
      d = 1 / h;
    ((l[0] *= c),
      (l[1] *= c),
      (l[2] *= c),
      (l[4] *= f),
      (l[5] *= f),
      (l[6] *= f),
      (l[8] *= d),
      (l[9] *= d),
      (l[10] *= d),
      Pt(t, l),
      (i[0] = n),
      (i[1] = a),
      (i[2] = h));
  }
  function Pe(e, t, r, i) {
    let n = e,
      a = t[0],
      h = t[1],
      s = t[2],
      l = t[3],
      c = a + a,
      f = h + h,
      d = s + s,
      p = a * c,
      u = a * f,
      m = a * d,
      g = h * f,
      x = h * d,
      v = s * d,
      b = l * c,
      F = l * f,
      _ = l * d,
      S = i[0],
      z = i[1],
      R = i[2];
    return (
      (n[0] = (1 - (g + v)) * S),
      (n[1] = (u + _) * S),
      (n[2] = (m - F) * S),
      (n[3] = 0),
      (n[4] = (u - _) * z),
      (n[5] = (1 - (p + v)) * z),
      (n[6] = (x + b) * z),
      (n[7] = 0),
      (n[8] = (m + F) * R),
      (n[9] = (x - b) * R),
      (n[10] = (1 - (p + g)) * R),
      (n[11] = 0),
      (n[12] = r[0]),
      (n[13] = r[1]),
      (n[14] = r[2]),
      (n[15] = 1),
      n
    );
  }
  function Ve(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = r + r,
      s = i + i,
      l = n + n,
      c = r * h,
      f = i * h,
      d = i * s,
      p = n * h,
      u = n * s,
      m = n * l,
      g = a * h,
      x = a * s,
      v = a * l;
    return (
      (e[0] = 1 - d - m),
      (e[1] = f + v),
      (e[2] = p - x),
      (e[3] = 0),
      (e[4] = f - v),
      (e[5] = 1 - c - m),
      (e[6] = u + g),
      (e[7] = 0),
      (e[8] = p + x),
      (e[9] = u - g),
      (e[10] = 1 - c - d),
      (e[11] = 0),
      (e[12] = 0),
      (e[13] = 0),
      (e[14] = 0),
      (e[15] = 1),
      e
    );
  }
  function Ne(e, t, r, i, n) {
    let a = 1 / Math.tan(t / 2),
      h = 1 / (i - n);
    return (
      (e[0] = a / r),
      (e[1] = 0),
      (e[2] = 0),
      (e[3] = 0),
      (e[4] = 0),
      (e[5] = a),
      (e[6] = 0),
      (e[7] = 0),
      (e[8] = 0),
      (e[9] = 0),
      (e[10] = (n + i) * h),
      (e[11] = -1),
      (e[12] = 0),
      (e[13] = 0),
      (e[14] = 2 * n * i * h),
      (e[15] = 0),
      e
    );
  }
  function Le(e, t, r, i, n, a, h) {
    let s = 1 / (t - r),
      l = 1 / (i - n),
      c = 1 / (a - h);
    return (
      (e[0] = -2 * s),
      (e[1] = 0),
      (e[2] = 0),
      (e[3] = 0),
      (e[4] = 0),
      (e[5] = -2 * l),
      (e[6] = 0),
      (e[7] = 0),
      (e[8] = 0),
      (e[9] = 0),
      (e[10] = 2 * c),
      (e[11] = 0),
      (e[12] = (t + r) * s),
      (e[13] = (n + i) * l),
      (e[14] = (h + a) * c),
      (e[15] = 1),
      e
    );
  }
  function Re(e, t, r, i) {
    let n = t[0],
      a = t[1],
      h = t[2],
      s = i[0],
      l = i[1],
      c = i[2],
      f = n - r[0],
      d = a - r[1],
      p = h - r[2],
      u = f * f + d * d + p * p;
    u === 0 ? (p = 1) : ((u = 1 / Math.sqrt(u)), (f *= u), (d *= u), (p *= u));
    let m = l * p - c * d,
      g = c * f - s * p,
      x = s * d - l * f;
    return (
      (u = m * m + g * g + x * x),
      u === 0 &&
        (c ? (s += 1e-6) : l ? (c += 1e-6) : (l += 1e-6),
        (m = l * p - c * d),
        (g = c * f - s * p),
        (x = s * d - l * f),
        (u = m * m + g * g + x * x)),
      (u = 1 / Math.sqrt(u)),
      (m *= u),
      (g *= u),
      (x *= u),
      (e[0] = m),
      (e[1] = g),
      (e[2] = x),
      (e[3] = 0),
      (e[4] = d * x - p * g),
      (e[5] = p * m - f * x),
      (e[6] = f * g - d * m),
      (e[7] = 0),
      (e[8] = f),
      (e[9] = d),
      (e[10] = p),
      (e[11] = 0),
      (e[12] = n),
      (e[13] = a),
      (e[14] = h),
      (e[15] = 1),
      e
    );
  }
  function Vt(e, t, r) {
    return (
      (e[0] = t[0] + r[0]),
      (e[1] = t[1] + r[1]),
      (e[2] = t[2] + r[2]),
      (e[3] = t[3] + r[3]),
      (e[4] = t[4] + r[4]),
      (e[5] = t[5] + r[5]),
      (e[6] = t[6] + r[6]),
      (e[7] = t[7] + r[7]),
      (e[8] = t[8] + r[8]),
      (e[9] = t[9] + r[9]),
      (e[10] = t[10] + r[10]),
      (e[11] = t[11] + r[11]),
      (e[12] = t[12] + r[12]),
      (e[13] = t[13] + r[13]),
      (e[14] = t[14] + r[14]),
      (e[15] = t[15] + r[15]),
      e
    );
  }
  function Nt(e, t, r) {
    return (
      (e[0] = t[0] - r[0]),
      (e[1] = t[1] - r[1]),
      (e[2] = t[2] - r[2]),
      (e[3] = t[3] - r[3]),
      (e[4] = t[4] - r[4]),
      (e[5] = t[5] - r[5]),
      (e[6] = t[6] - r[6]),
      (e[7] = t[7] - r[7]),
      (e[8] = t[8] - r[8]),
      (e[9] = t[9] - r[9]),
      (e[10] = t[10] - r[10]),
      (e[11] = t[11] - r[11]),
      (e[12] = t[12] - r[12]),
      (e[13] = t[13] - r[13]),
      (e[14] = t[14] - r[14]),
      (e[15] = t[15] - r[15]),
      e
    );
  }
  function Ie(e, t, r) {
    return (
      (e[0] = t[0] * r),
      (e[1] = t[1] * r),
      (e[2] = t[2] * r),
      (e[3] = t[3] * r),
      (e[4] = t[4] * r),
      (e[5] = t[5] * r),
      (e[6] = t[6] * r),
      (e[7] = t[7] * r),
      (e[8] = t[8] * r),
      (e[9] = t[9] * r),
      (e[10] = t[10] * r),
      (e[11] = t[11] * r),
      (e[12] = t[12] * r),
      (e[13] = t[13] * r),
      (e[14] = t[14] * r),
      (e[15] = t[15] * r),
      e
    );
  }
  var Z = class extends Array {
    constructor(
      t = 1,
      r = 0,
      i = 0,
      n = 0,
      a = 0,
      h = 1,
      s = 0,
      l = 0,
      c = 0,
      f = 0,
      d = 1,
      p = 0,
      u = 0,
      m = 0,
      g = 0,
      x = 1,
    ) {
      return (super(t, r, i, n, a, h, s, l, c, f, d, p, u, m, g, x), this);
    }
    get x() {
      return this[12];
    }
    get y() {
      return this[13];
    }
    get z() {
      return this[14];
    }
    get w() {
      return this[15];
    }
    set x(t) {
      this[12] = t;
    }
    set y(t) {
      this[13] = t;
    }
    set z(t) {
      this[14] = t;
    }
    set w(t) {
      this[15] = t;
    }
    set(t, r, i, n, a, h, s, l, c, f, d, p, u, m, g, x) {
      return t.length
        ? this.copy(t)
        : (Ae(this, t, r, i, n, a, h, s, l, c, f, d, p, u, m, g, x), this);
    }
    translate(t, r = this) {
      return (be(this, r, t), this);
    }
    rotate(t, r, i = this) {
      return (Se(this, i, t, r), this);
    }
    scale(t, r = this) {
      return (ze(this, r, typeof t == "number" ? [t, t, t] : t), this);
    }
    add(t, r) {
      return (r ? Vt(this, t, r) : Vt(this, this, t), this);
    }
    sub(t, r) {
      return (r ? Nt(this, t, r) : Nt(this, this, t), this);
    }
    multiply(t, r) {
      return (
        t.length ? (r ? Ot(this, t, r) : Ot(this, this, t)) : Ie(this, this, t),
        this
      );
    }
    identity() {
      return (Ee(this), this);
    }
    copy(t) {
      return (Fe(this, t), this);
    }
    fromPerspective({ fov: t, aspect: r, near: i, far: n } = {}) {
      return (Ne(this, t, r, i, n), this);
    }
    fromOrthogonal({ left: t, right: r, bottom: i, top: n, near: a, far: h }) {
      return (Le(this, t, r, i, n, a, h), this);
    }
    fromQuaternion(t) {
      return (Ve(this, t), this);
    }
    setPosition(t) {
      return ((this.x = t[0]), (this.y = t[1]), (this.z = t[2]), this);
    }
    inverse(t = this) {
      return (_e(this, t), this);
    }
    compose(t, r, i) {
      return (Pe(this, t, r, i), this);
    }
    decompose(t, r, i) {
      return (Te(this, t, r, i), this);
    }
    getRotation(t) {
      return (Pt(t, this), this);
    }
    getTranslation(t) {
      return (Ce(t, this), this);
    }
    getScaling(t) {
      return (Tt(t, this), this);
    }
    getMaxScaleOnAxis() {
      return Oe(this);
    }
    lookAt(t, r, i) {
      return (Re(this, t, r, i), this);
    }
    determinant() {
      return Ct(this);
    }
    fromArray(t, r = 0) {
      return (
        (this[0] = t[r]),
        (this[1] = t[r + 1]),
        (this[2] = t[r + 2]),
        (this[3] = t[r + 3]),
        (this[4] = t[r + 4]),
        (this[5] = t[r + 5]),
        (this[6] = t[r + 6]),
        (this[7] = t[r + 7]),
        (this[8] = t[r + 8]),
        (this[9] = t[r + 9]),
        (this[10] = t[r + 10]),
        (this[11] = t[r + 11]),
        (this[12] = t[r + 12]),
        (this[13] = t[r + 13]),
        (this[14] = t[r + 14]),
        (this[15] = t[r + 15]),
        this
      );
    }
    toArray(t = [], r = 0) {
      return (
        (t[r] = this[0]),
        (t[r + 1] = this[1]),
        (t[r + 2] = this[2]),
        (t[r + 3] = this[3]),
        (t[r + 4] = this[4]),
        (t[r + 5] = this[5]),
        (t[r + 6] = this[6]),
        (t[r + 7] = this[7]),
        (t[r + 8] = this[8]),
        (t[r + 9] = this[9]),
        (t[r + 10] = this[10]),
        (t[r + 11] = this[11]),
        (t[r + 12] = this[12]),
        (t[r + 13] = this[13]),
        (t[r + 14] = this[14]),
        (t[r + 15] = this[15]),
        t
      );
    }
  };
  function Be(e, t, r = "YXZ") {
    return (
      r === "XYZ"
        ? ((e[1] = Math.asin(Math.min(Math.max(t[8], -1), 1))),
          Math.abs(t[8]) < 0.99999
            ? ((e[0] = Math.atan2(-t[9], t[10])),
              (e[2] = Math.atan2(-t[4], t[0])))
            : ((e[0] = Math.atan2(t[6], t[5])), (e[2] = 0)))
        : r === "YXZ"
          ? ((e[0] = Math.asin(-Math.min(Math.max(t[9], -1), 1))),
            Math.abs(t[9]) < 0.99999
              ? ((e[1] = Math.atan2(t[8], t[10])),
                (e[2] = Math.atan2(t[1], t[5])))
              : ((e[1] = Math.atan2(-t[2], t[0])), (e[2] = 0)))
          : r === "ZXY"
            ? ((e[0] = Math.asin(Math.min(Math.max(t[6], -1), 1))),
              Math.abs(t[6]) < 0.99999
                ? ((e[1] = Math.atan2(-t[2], t[10])),
                  (e[2] = Math.atan2(-t[4], t[5])))
                : ((e[1] = 0), (e[2] = Math.atan2(t[1], t[0]))))
            : r === "ZYX"
              ? ((e[1] = Math.asin(-Math.min(Math.max(t[2], -1), 1))),
                Math.abs(t[2]) < 0.99999
                  ? ((e[0] = Math.atan2(t[6], t[10])),
                    (e[2] = Math.atan2(t[1], t[0])))
                  : ((e[0] = 0), (e[2] = Math.atan2(-t[4], t[5]))))
              : r === "YZX"
                ? ((e[2] = Math.asin(Math.min(Math.max(t[1], -1), 1))),
                  Math.abs(t[1]) < 0.99999
                    ? ((e[0] = Math.atan2(-t[9], t[5])),
                      (e[1] = Math.atan2(-t[2], t[0])))
                    : ((e[0] = 0), (e[1] = Math.atan2(t[8], t[10]))))
                : r === "XZY" &&
                  ((e[2] = Math.asin(-Math.min(Math.max(t[4], -1), 1))),
                  Math.abs(t[4]) < 0.99999
                    ? ((e[0] = Math.atan2(t[6], t[5])),
                      (e[1] = Math.atan2(t[8], t[0])))
                    : ((e[0] = Math.atan2(-t[9], t[10])), (e[1] = 0))),
      e
    );
  }
  var De = new Z(),
    vt = class extends Array {
      constructor(t = 0, r = t, i = t, n = "YXZ") {
        (super(t, r, i),
          (this.order = n),
          (this.onChange = () => {}),
          (this._target = this));
        let a = ["0", "1", "2"];
        return new Proxy(this, {
          set(h, s) {
            let l = Reflect.set(...arguments);
            return (l && a.includes(s) && h.onChange(), l);
          },
        });
      }
      get x() {
        return this[0];
      }
      get y() {
        return this[1];
      }
      get z() {
        return this[2];
      }
      set x(t) {
        ((this._target[0] = t), this.onChange());
      }
      set y(t) {
        ((this._target[1] = t), this.onChange());
      }
      set z(t) {
        ((this._target[2] = t), this.onChange());
      }
      set(t, r = t, i = t) {
        return t.length
          ? this.copy(t)
          : ((this._target[0] = t),
            (this._target[1] = r),
            (this._target[2] = i),
            this.onChange(),
            this);
      }
      copy(t) {
        return (
          (this._target[0] = t[0]),
          (this._target[1] = t[1]),
          (this._target[2] = t[2]),
          this.onChange(),
          this
        );
      }
      reorder(t) {
        return ((this._target.order = t), this.onChange(), this);
      }
      fromRotationMatrix(t, r = this.order) {
        return (Be(this._target, t, r), this.onChange(), this);
      }
      fromQuaternion(t, r = this.order, i) {
        return (
          De.fromQuaternion(t),
          this._target.fromRotationMatrix(De, r),
          i || this.onChange(),
          this
        );
      }
      fromArray(t, r = 0) {
        return (
          (this._target[0] = t[r]),
          (this._target[1] = t[r + 1]),
          (this._target[2] = t[r + 2]),
          this
        );
      }
      toArray(t = [], r = 0) {
        return (
          (t[r] = this[0]),
          (t[r + 1] = this[1]),
          (t[r + 2] = this[2]),
          t
        );
      }
    };
  var J = class {
    constructor() {
      ((this.parent = null),
        (this.children = []),
        (this.visible = !0),
        (this.matrix = new Z()),
        (this.worldMatrix = new Z()),
        (this.matrixAutoUpdate = !0),
        (this.worldMatrixNeedsUpdate = !1),
        (this.position = new I()),
        (this.quaternion = new xt()),
        (this.scale = new I(1)),
        (this.rotation = new vt()),
        (this.up = new I(0, 1, 0)),
        (this.rotation._target.onChange = () =>
          this.quaternion.fromEuler(this.rotation, !0)),
        (this.quaternion._target.onChange = () =>
          this.rotation.fromQuaternion(this.quaternion, void 0, !0)));
    }
    setParent(t, r = !0) {
      (this.parent && t !== this.parent && this.parent.removeChild(this, !1),
        (this.parent = t),
        r && t && t.addChild(this, !1));
    }
    addChild(t, r = !0) {
      (~this.children.indexOf(t) || this.children.push(t),
        r && t.setParent(this, !1));
    }
    removeChild(t, r = !0) {
      (~this.children.indexOf(t) &&
        this.children.splice(this.children.indexOf(t), 1),
        r && t.setParent(null, !1));
    }
    updateMatrixWorld(t) {
      (this.matrixAutoUpdate && this.updateMatrix(),
        (this.worldMatrixNeedsUpdate || t) &&
          (this.parent === null
            ? this.worldMatrix.copy(this.matrix)
            : this.worldMatrix.multiply(this.parent.worldMatrix, this.matrix),
          (this.worldMatrixNeedsUpdate = !1),
          (t = !0)));
      for (let r = 0, i = this.children.length; r < i; r++)
        this.children[r].updateMatrixWorld(t);
    }
    updateMatrix() {
      (this.matrix.compose(this.quaternion, this.position, this.scale),
        (this.worldMatrixNeedsUpdate = !0));
    }
    traverse(t) {
      if (!t(this))
        for (let r = 0, i = this.children.length; r < i; r++)
          this.children[r].traverse(t);
    }
    decompose() {
      (this.matrix.decompose(
        this.quaternion._target,
        this.position,
        this.scale,
      ),
        this.rotation.fromQuaternion(this.quaternion));
    }
    lookAt(t, r = !1) {
      (r
        ? this.matrix.lookAt(this.position, t, this.up)
        : this.matrix.lookAt(t, this.position, this.up),
        this.matrix.getRotation(this.quaternion._target),
        this.rotation.fromQuaternion(this.quaternion));
    }
  };
  var lr = new Z(),
    or = new I(),
    cr = new I(),
    lt = class extends J {
      constructor(
        t,
        {
          near: r = 0.1,
          far: i = 100,
          fov: n = 45,
          aspect: a = 1,
          left: h,
          right: s,
          bottom: l,
          top: c,
          zoom: f = 1,
        } = {},
      ) {
        (super(),
          Object.assign(this, {
            near: r,
            far: i,
            fov: n,
            aspect: a,
            left: h,
            right: s,
            bottom: l,
            top: c,
            zoom: f,
          }),
          (this.projectionMatrix = new Z()),
          (this.viewMatrix = new Z()),
          (this.projectionViewMatrix = new Z()),
          (this.worldPosition = new I()),
          (this.type = h || s ? "orthographic" : "perspective"),
          this.type === "orthographic"
            ? this.orthographic()
            : this.perspective());
      }
      perspective({
        near: t = this.near,
        far: r = this.far,
        fov: i = this.fov,
        aspect: n = this.aspect,
      } = {}) {
        return (
          Object.assign(this, { near: t, far: r, fov: i, aspect: n }),
          this.projectionMatrix.fromPerspective({
            fov: i * (Math.PI / 180),
            aspect: n,
            near: t,
            far: r,
          }),
          (this.type = "perspective"),
          this
        );
      }
      orthographic({
        near: t = this.near,
        far: r = this.far,
        left: i = this.left || -1,
        right: n = this.right || 1,
        bottom: a = this.bottom || -1,
        top: h = this.top || 1,
        zoom: s = this.zoom,
      } = {}) {
        return (
          Object.assign(this, {
            near: t,
            far: r,
            left: i,
            right: n,
            bottom: a,
            top: h,
            zoom: s,
          }),
          (i /= s),
          (n /= s),
          (a /= s),
          (h /= s),
          this.projectionMatrix.fromOrthogonal({
            left: i,
            right: n,
            bottom: a,
            top: h,
            near: t,
            far: r,
          }),
          (this.type = "orthographic"),
          this
        );
      }
      updateMatrixWorld() {
        return (
          super.updateMatrixWorld(),
          this.viewMatrix.inverse(this.worldMatrix),
          this.worldMatrix.getTranslation(this.worldPosition),
          this.projectionViewMatrix.multiply(
            this.projectionMatrix,
            this.viewMatrix,
          ),
          this
        );
      }
      updateProjectionMatrix() {
        return this.type === "perspective"
          ? this.perspective()
          : this.orthographic();
      }
      lookAt(t) {
        return (super.lookAt(t, !0), this);
      }
      project(t) {
        return (
          t.applyMatrix4(this.viewMatrix),
          t.applyMatrix4(this.projectionMatrix),
          this
        );
      }
      unproject(t) {
        return (
          t.applyMatrix4(lr.inverse(this.projectionMatrix)),
          t.applyMatrix4(this.worldMatrix),
          this
        );
      }
      updateFrustum() {
        this.frustum ||
          (this.frustum = [
            new I(),
            new I(),
            new I(),
            new I(),
            new I(),
            new I(),
          ]);
        let t = this.projectionViewMatrix;
        ((this.frustum[0].set(t[3] - t[0], t[7] - t[4], t[11] - t[8]).constant =
          t[15] - t[12]),
          (this.frustum[1].set(
            t[3] + t[0],
            t[7] + t[4],
            t[11] + t[8],
          ).constant = t[15] + t[12]),
          (this.frustum[2].set(
            t[3] + t[1],
            t[7] + t[5],
            t[11] + t[9],
          ).constant = t[15] + t[13]),
          (this.frustum[3].set(
            t[3] - t[1],
            t[7] - t[5],
            t[11] - t[9],
          ).constant = t[15] - t[13]),
          (this.frustum[4].set(
            t[3] - t[2],
            t[7] - t[6],
            t[11] - t[10],
          ).constant = t[15] - t[14]),
          (this.frustum[5].set(
            t[3] + t[2],
            t[7] + t[6],
            t[11] + t[10],
          ).constant = t[15] + t[14]));
        for (let r = 0; r < 6; r++) {
          let i = 1 / this.frustum[r].distance();
          (this.frustum[r].multiply(i), (this.frustum[r].constant *= i));
        }
      }
      frustumIntersectsMesh(t, r = t.worldMatrix) {
        if (
          !t.geometry.attributes.position ||
          ((!t.geometry.bounds || t.geometry.bounds.radius === 1 / 0) &&
            t.geometry.computeBoundingSphere(),
          !t.geometry.bounds)
        )
          return !0;
        let i = or;
        (i.copy(t.geometry.bounds.center), i.applyMatrix4(r));
        let n = t.geometry.bounds.radius * r.getMaxScaleOnAxis();
        return this.frustumIntersectsSphere(i, n);
      }
      frustumIntersectsSphere(t, r) {
        let i = cr;
        for (let n = 0; n < 6; n++) {
          let a = this.frustum[n];
          if (i.copy(a).dot(t) + a.constant < -r) return !1;
        }
        return !0;
      }
    };
  function Ue(e, t) {
    return (
      (e[0] = t[0]),
      (e[1] = t[1]),
      (e[2] = t[2]),
      (e[3] = t[4]),
      (e[4] = t[5]),
      (e[5] = t[6]),
      (e[6] = t[8]),
      (e[7] = t[9]),
      (e[8] = t[10]),
      e
    );
  }
  function qe(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = r + r,
      s = i + i,
      l = n + n,
      c = r * h,
      f = i * h,
      d = i * s,
      p = n * h,
      u = n * s,
      m = n * l,
      g = a * h,
      x = a * s,
      v = a * l;
    return (
      (e[0] = 1 - d - m),
      (e[3] = f - v),
      (e[6] = p + x),
      (e[1] = f + v),
      (e[4] = 1 - c - m),
      (e[7] = u - g),
      (e[2] = p - x),
      (e[5] = u + g),
      (e[8] = 1 - c - d),
      e
    );
  }
  function ke(e, t) {
    return (
      (e[0] = t[0]),
      (e[1] = t[1]),
      (e[2] = t[2]),
      (e[3] = t[3]),
      (e[4] = t[4]),
      (e[5] = t[5]),
      (e[6] = t[6]),
      (e[7] = t[7]),
      (e[8] = t[8]),
      e
    );
  }
  function We(e, t, r, i, n, a, h, s, l, c) {
    return (
      (e[0] = t),
      (e[1] = r),
      (e[2] = i),
      (e[3] = n),
      (e[4] = a),
      (e[5] = h),
      (e[6] = s),
      (e[7] = l),
      (e[8] = c),
      e
    );
  }
  function je(e) {
    return (
      (e[0] = 1),
      (e[1] = 0),
      (e[2] = 0),
      (e[3] = 0),
      (e[4] = 1),
      (e[5] = 0),
      (e[6] = 0),
      (e[7] = 0),
      (e[8] = 1),
      e
    );
  }
  function Ge(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = t[4],
      s = t[5],
      l = t[6],
      c = t[7],
      f = t[8],
      d = f * h - s * c,
      p = -f * a + s * l,
      u = c * a - h * l,
      m = r * d + i * p + n * u;
    return m
      ? ((m = 1 / m),
        (e[0] = d * m),
        (e[1] = (-f * i + n * c) * m),
        (e[2] = (s * i - n * h) * m),
        (e[3] = p * m),
        (e[4] = (f * r - n * l) * m),
        (e[5] = (-s * r + n * a) * m),
        (e[6] = u * m),
        (e[7] = (-c * r + i * l) * m),
        (e[8] = (h * r - i * a) * m),
        e)
      : null;
  }
  function Lt(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = t[4],
      l = t[5],
      c = t[6],
      f = t[7],
      d = t[8],
      p = r[0],
      u = r[1],
      m = r[2],
      g = r[3],
      x = r[4],
      v = r[5],
      b = r[6],
      F = r[7],
      _ = r[8];
    return (
      (e[0] = p * i + u * h + m * c),
      (e[1] = p * n + u * s + m * f),
      (e[2] = p * a + u * l + m * d),
      (e[3] = g * i + x * h + v * c),
      (e[4] = g * n + x * s + v * f),
      (e[5] = g * a + x * l + v * d),
      (e[6] = b * i + F * h + _ * c),
      (e[7] = b * n + F * s + _ * f),
      (e[8] = b * a + F * l + _ * d),
      e
    );
  }
  function Qe(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = t[4],
      l = t[5],
      c = t[6],
      f = t[7],
      d = t[8],
      p = r[0],
      u = r[1];
    return (
      (e[0] = i),
      (e[1] = n),
      (e[2] = a),
      (e[3] = h),
      (e[4] = s),
      (e[5] = l),
      (e[6] = p * i + u * h + c),
      (e[7] = p * n + u * s + f),
      (e[8] = p * a + u * l + d),
      e
    );
  }
  function Xe(e, t, r) {
    let i = t[0],
      n = t[1],
      a = t[2],
      h = t[3],
      s = t[4],
      l = t[5],
      c = t[6],
      f = t[7],
      d = t[8],
      p = Math.sin(r),
      u = Math.cos(r);
    return (
      (e[0] = u * i + p * h),
      (e[1] = u * n + p * s),
      (e[2] = u * a + p * l),
      (e[3] = u * h - p * i),
      (e[4] = u * s - p * n),
      (e[5] = u * l - p * a),
      (e[6] = c),
      (e[7] = f),
      (e[8] = d),
      e
    );
  }
  function Ye(e, t, r) {
    let i = r[0],
      n = r[1];
    return (
      (e[0] = i * t[0]),
      (e[1] = i * t[1]),
      (e[2] = i * t[2]),
      (e[3] = n * t[3]),
      (e[4] = n * t[4]),
      (e[5] = n * t[5]),
      (e[6] = t[6]),
      (e[7] = t[7]),
      (e[8] = t[8]),
      e
    );
  }
  function He(e, t) {
    let r = t[0],
      i = t[1],
      n = t[2],
      a = t[3],
      h = t[4],
      s = t[5],
      l = t[6],
      c = t[7],
      f = t[8],
      d = t[9],
      p = t[10],
      u = t[11],
      m = t[12],
      g = t[13],
      x = t[14],
      v = t[15],
      b = r * s - i * h,
      F = r * l - n * h,
      _ = r * c - a * h,
      S = i * l - n * s,
      z = i * c - a * s,
      R = n * c - a * l,
      k = f * g - d * m,
      D = f * x - p * m,
      B = f * v - u * m,
      U = d * x - p * g,
      W = d * v - u * g,
      q = p * v - u * x,
      T = b * q - F * W + _ * U + S * B - z * D + R * k;
    return T
      ? ((T = 1 / T),
        (e[0] = (s * q - l * W + c * U) * T),
        (e[1] = (l * B - h * q - c * D) * T),
        (e[2] = (h * W - s * B + c * k) * T),
        (e[3] = (n * W - i * q - a * U) * T),
        (e[4] = (r * q - n * B + a * D) * T),
        (e[5] = (i * B - r * W - a * k) * T),
        (e[6] = (g * R - x * z + v * S) * T),
        (e[7] = (x * _ - m * R - v * F) * T),
        (e[8] = (m * z - g * _ + v * b) * T),
        e)
      : null;
  }
  var yt = class extends Array {
    constructor(t = 1, r = 0, i = 0, n = 0, a = 1, h = 0, s = 0, l = 0, c = 1) {
      return (super(t, r, i, n, a, h, s, l, c), this);
    }
    set(t, r, i, n, a, h, s, l, c) {
      return t.length
        ? this.copy(t)
        : (We(this, t, r, i, n, a, h, s, l, c), this);
    }
    translate(t, r = this) {
      return (Qe(this, r, t), this);
    }
    rotate(t, r = this) {
      return (Xe(this, r, t), this);
    }
    scale(t, r = this) {
      return (Ye(this, r, t), this);
    }
    multiply(t, r) {
      return (r ? Lt(this, t, r) : Lt(this, this, t), this);
    }
    identity() {
      return (je(this), this);
    }
    copy(t) {
      return (ke(this, t), this);
    }
    fromMatrix4(t) {
      return (Ue(this, t), this);
    }
    fromQuaternion(t) {
      return (qe(this, t), this);
    }
    fromBasis(t, r, i) {
      return (
        this.set(t[0], t[1], t[2], r[0], r[1], r[2], i[0], i[1], i[2]),
        this
      );
    }
    inverse(t = this) {
      return (Ge(this, t), this);
    }
    getNormalMatrix(t) {
      return (He(this, t), this);
    }
  };
  var dr = 0,
    it = class extends J {
      constructor(
        t,
        {
          geometry: r,
          program: i,
          mode: n = t.TRIANGLES,
          frustumCulled: a = !0,
          renderOrder: h = 0,
        } = {},
      ) {
        (super(),
          t.canvas || console.error("gl not passed as first argument to Mesh"),
          (this.gl = t),
          (this.id = dr++),
          (this.geometry = r),
          (this.program = i),
          (this.mode = n),
          (this.frustumCulled = a),
          (this.renderOrder = h),
          (this.modelViewMatrix = new Z()),
          (this.normalMatrix = new yt()),
          (this.beforeRenderCallbacks = []),
          (this.afterRenderCallbacks = []));
      }
      onBeforeRender(t) {
        return (this.beforeRenderCallbacks.push(t), this);
      }
      onAfterRender(t) {
        return (this.afterRenderCallbacks.push(t), this);
      }
      draw({ camera: t } = {}) {
        (t &&
          (this.program.uniforms.modelMatrix ||
            Object.assign(this.program.uniforms, {
              modelMatrix: { value: null },
              viewMatrix: { value: null },
              modelViewMatrix: { value: null },
              normalMatrix: { value: null },
              projectionMatrix: { value: null },
              cameraPosition: { value: null },
            }),
          (this.program.uniforms.projectionMatrix.value = t.projectionMatrix),
          (this.program.uniforms.cameraPosition.value = t.worldPosition),
          (this.program.uniforms.viewMatrix.value = t.viewMatrix),
          this.modelViewMatrix.multiply(t.viewMatrix, this.worldMatrix),
          this.normalMatrix.getNormalMatrix(this.modelViewMatrix),
          (this.program.uniforms.modelMatrix.value = this.worldMatrix),
          (this.program.uniforms.modelViewMatrix.value = this.modelViewMatrix),
          (this.program.uniforms.normalMatrix.value = this.normalMatrix)),
          this.beforeRenderCallbacks.forEach(
            (i) => i && i({ mesh: this, camera: t }),
          ));
        let r = this.program.cullFace && this.worldMatrix.determinant() < 0;
        (this.program.use({ flipFaces: r }),
          this.geometry.draw({ mode: this.mode, program: this.program }),
          this.afterRenderCallbacks.forEach(
            (i) => i && i({ mesh: this, camera: t }),
          ));
      }
    };
  var nt = class e extends $ {
    constructor(
      t,
      {
        width: r = 1,
        height: i = 1,
        widthSegments: n = 1,
        heightSegments: a = 1,
        attributes: h = {},
      } = {},
    ) {
      let s = n,
        l = a,
        c = (s + 1) * (l + 1),
        f = s * l * 6,
        d = new Float32Array(c * 3),
        p = new Float32Array(c * 3),
        u = new Float32Array(c * 2),
        m = f > 65536 ? new Uint32Array(f) : new Uint16Array(f);
      (e.buildPlane(d, p, u, m, r, i, 0, s, l),
        Object.assign(h, {
          position: { size: 3, data: d },
          normal: { size: 3, data: p },
          uv: { size: 2, data: u },
          index: { data: m },
        }),
        super(t, h));
    }
    static buildPlane(
      t,
      r,
      i,
      n,
      a,
      h,
      s,
      l,
      c,
      f = 0,
      d = 1,
      p = 2,
      u = 1,
      m = -1,
      g = 0,
      x = 0,
    ) {
      let v = g,
        b = a / l,
        F = h / c;
      for (let _ = 0; _ <= c; _++) {
        let S = _ * F - h / 2;
        for (let z = 0; z <= l; z++, g++) {
          let R = z * b - a / 2;
          if (
            ((t[g * 3 + f] = R * u),
            (t[g * 3 + d] = S * m),
            (t[g * 3 + p] = s / 2),
            (r[g * 3 + f] = 0),
            (r[g * 3 + d] = 0),
            (r[g * 3 + p] = s >= 0 ? 1 : -1),
            (i[g * 2] = z / l),
            (i[g * 2 + 1] = 1 - _ / c),
            _ === c || z === l)
          )
            continue;
          let k = v + z + _ * (l + 1),
            D = v + z + (_ + 1) * (l + 1),
            B = v + z + (_ + 1) * (l + 1) + 1,
            U = v + z + _ * (l + 1) + 1;
          ((n[x * 6] = k),
            (n[x * 6 + 1] = D),
            (n[x * 6 + 2] = U),
            (n[x * 6 + 3] = D),
            (n[x * 6 + 4] = B),
            (n[x * 6 + 5] = U),
            x++);
        }
      }
    }
  };
  var dt = class extends $ {
    constructor(
      t,
      {
        width: r = 1,
        height: i = 1,
        depth: n = 1,
        widthSegments: a = 1,
        heightSegments: h = 1,
        depthSegments: s = 1,
        attributes: l = {},
      } = {},
    ) {
      let c = a,
        f = h,
        d = s,
        p =
          (c + 1) * (f + 1) * 2 + (c + 1) * (d + 1) * 2 + (f + 1) * (d + 1) * 2,
        u = (c * f * 2 + c * d * 2 + f * d * 2) * 6,
        m = new Float32Array(p * 3),
        g = new Float32Array(p * 3),
        x = new Float32Array(p * 2),
        v = p > 65536 ? new Uint32Array(u) : new Uint16Array(u),
        b = 0,
        F = 0;
      (nt.buildPlane(m, g, x, v, n, i, r, d, f, 2, 1, 0, -1, -1, b, F),
        (b += (d + 1) * (f + 1)),
        (F += d * f),
        nt.buildPlane(m, g, x, v, n, i, -r, d, f, 2, 1, 0, 1, -1, b, F),
        (b += (d + 1) * (f + 1)),
        (F += d * f),
        nt.buildPlane(m, g, x, v, r, n, i, d, c, 0, 2, 1, 1, 1, b, F),
        (b += (c + 1) * (d + 1)),
        (F += c * d),
        nt.buildPlane(m, g, x, v, r, n, -i, d, c, 0, 2, 1, 1, -1, b, F),
        (b += (c + 1) * (d + 1)),
        (F += c * d),
        nt.buildPlane(m, g, x, v, r, i, -n, c, f, 0, 1, 2, -1, -1, b, F),
        (b += (c + 1) * (f + 1)),
        (F += c * f),
        nt.buildPlane(m, g, x, v, r, i, n, c, f, 0, 1, 2, 1, -1, b, F),
        Object.assign(l, {
          position: { size: 3, data: m },
          normal: { size: 3, data: g },
          uv: { size: 2, data: x },
          index: { data: v },
        }),
        super(t, l));
    }
  };
  var pt = class extends $ {
    constructor(
      t,
      {
        radius: r = 0.5,
        tube: i = 0.2,
        radialSegments: n = 8,
        tubularSegments: a = 6,
        arc: h = Math.PI * 2,
        attributes: s = {},
      } = {},
    ) {
      let l = (n + 1) * (a + 1),
        c = n * a * 6,
        f = new Float32Array(l * 3),
        d = new Float32Array(l * 3),
        p = new Float32Array(l * 2),
        u = l > 65536 ? new Uint32Array(c) : new Uint16Array(c),
        m = new I(),
        g = new I(),
        x = new I(),
        v = 0;
      for (let b = 0; b <= n; b++)
        for (let F = 0; F <= a; F++, v++) {
          let _ = (F / a) * h,
            S = (b / n) * Math.PI * 2;
          ((g.x = (r + i * Math.cos(S)) * Math.cos(_)),
            (g.y = (r + i * Math.cos(S)) * Math.sin(_)),
            (g.z = i * Math.sin(S)),
            f.set([g.x, g.y, g.z], v * 3),
            (m.x = r * Math.cos(_)),
            (m.y = r * Math.sin(_)),
            x.sub(g, m).normalize(),
            d.set([x.x, x.y, x.z], v * 3),
            p.set([F / a, b / n], v * 2));
        }
      v = 0;
      for (let b = 1; b <= n; b++)
        for (let F = 1; F <= a; F++, v++) {
          let _ = (a + 1) * b + F - 1,
            S = (a + 1) * (b - 1) + F - 1,
            z = (a + 1) * (b - 1) + F,
            R = (a + 1) * b + F;
          u.set([_, S, R, S, z, R], v * 6);
        }
      (Object.assign(s, {
        position: { size: 3, data: f },
        normal: { size: 3, data: d },
        uv: { size: 2, data: p },
        index: { data: u },
      }),
        super(t, s));
    }
  };
  (function () {
    var e = document.documentElement,
      t = location.search.indexOf("orpgl=force") > -1;
    if (t)
      try {
        localStorage.setItem("orpgl", "force");
      } catch (o) {}
    var r =
      t ||
      (function () {
        try {
          return localStorage.getItem("orpgl") === "force";
        } catch (o) {
          return !1;
        }
      })();
    if (/orpgl=off/.test(location.search)) return;
    var i = matchMedia("(prefers-reduced-motion: reduce)");
    function n(o) {
      for (var w in o) if (w.indexOf("__reactFiber") === 0) return !0;
      return !1;
    }
    function a() {
      if (r) return !1;
      if (i.matches) return !0;
      var o = navigator.hardwareConcurrency || 4,
        w = navigator.deviceMemory || 4;
      return o < 4 || w < 3;
    }
    function h() {
      try {
        var o = document.createElement("canvas");
        return !!(o.getContext("webgl2") || o.getContext("webgl"));
      } catch (w) {
        return !1;
      }
    }
    var s = {
        on: !1,
        failed: !1,
        r: null,
        cv: null,
        gl: null,
        panel: null,
        kind: -1,
        scenes: {},
        raf: 0,
        t0: 0,
        last: 0,
        idleAt: 0,
        fr: 0,
        sum: 0,
        W: 0,
        H: 0,
        wf: null,
      },
      l = function (o, w) {
        return o + (w - o);
      };
    function c(o) {
      return o < 0 ? 0 : o > 1 ? 1 : o * o * (3 - 2 * o);
    }
    function f(o) {
      o = Math.max(0, Math.min(1, o));
      var w = 1.4,
        C = o - 1;
      return 1 + (w + 1) * C * C * C + w * C * C;
    }
    function d(o) {
      return (
        (o = Math.max(0, Math.min(1, o))),
        o < 0.5 ? 4 * o * o * o : 1 - Math.pow(-2 * o + 2, 3) / 2
      );
    }
    var p = "gl_FragColor=vec4(col,max(col.r,max(col.g,col.b)));";
    function u(o, w, C, P, M) {
      var y = 1 - M;
      return [
        y * y * y * o[0] +
          3 * y * y * M * w[0] +
          3 * y * M * M * C[0] +
          M * M * M * P[0],
        y * y * y * o[1] +
          3 * y * y * M * w[1] +
          3 * y * M * M * C[1] +
          M * M * M * P[1],
      ];
    }
    function m(o, w, C) {
      for (
        var P = o / 763,
          M = w / 137,
          y = function (L, j) {
            return [L * P, j * M];
          },
          O = [y(0, 100), y(150, 20), y(250, 140), y(380, 70)],
          E = [y(380, 70), y(510, 0), y(640, 10), y(763, 60)],
          A = [],
          N = 0;
        N <= C;
        N++
      ) {
        var V = N / C;
        A.push(
          V < 0.5
            ? u(O[0], O[1], O[2], O[3], V * 2)
            : u(E[0], E[1], E[2], E[3], (V - 0.5) * 2),
        );
      }
      return A;
    }
    function g(o) {
      for (
        var w = 140,
          C = new Float32Array((w + 1) * 2 * 3),
          P = new Float32Array((w + 1) * 2 * 2),
          M = new Float32Array((w + 1) * 2),
          y = new Float32Array((w + 1) * 2),
          O = new Uint16Array(w * 6),
          E = 0;
        E < w;
        E++
      ) {
        var A = E * 2;
        O.set([A, A + 1, A + 2, A + 1, A + 3, A + 2], E * 6);
      }
      for (E = 0; E <= w; E++)
        ((M[E * 2] = -1),
          (M[E * 2 + 1] = 1),
          (y[E * 2] = y[E * 2 + 1] = E / w));
      var N = new $(o, {
          position: { size: 3, data: C },
          nrm: { size: 2, data: P },
          side: { size: 1, data: M },
          t: { size: 1, data: y },
          index: { data: O },
        }),
        V = new rt(o, {
          vertex:
            "attribute vec3 position;attribute vec2 nrm;attribute float side;attribute float t;uniform mat4 modelViewMatrix,projectionMatrix;uniform float uW;varying float vS;varying float vT;void main(){float w=uW*(.35+.65*sin(3.14159*clamp(t,0.,1.)));vec3 p=position+vec3(nrm*side*w,0.);vS=side;vT=t;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
          fragment:
            "precision highp float;varying float vS;varying float vT;uniform float uHead,uTime,uFade;void main(){float d=uHead-vT;float across=1.-vS*vS;float core=pow(across,3.);float trail=d>0.?exp(-d*4.5):0.;float head=exp(-abs(d)*70.)*step(vT,uHead+.002);float rest=d>0.?.16+.1*sin(vT*26.-uTime*2.2):0.;float a=(trail*(.25+.75*core)+head*1.4*core+rest*across)*uFade;vec3 col=mix(vec3(.43,.28,.78),vec3(.93,.88,1.),clamp(core*(trail+head),0.,1.))*a;" +
            p +
            "}",
          uniforms: {
            uW: { value: 7 },
            uHead: { value: 0 },
            uTime: { value: 0 },
            uFade: { value: 1 },
          },
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          cullFace: null,
        });
      V.setBlendFunc(o.ONE, o.ONE, o.ONE, o.ONE);
      var L = new it(o, { geometry: N, program: V, frustumCulled: !1 }),
        j = 120,
        G = new Float32Array(j * 3),
        Q = new Float32Array(j),
        Y = new Float32Array(j),
        X = new $(o, {
          position: { size: 3, data: G },
          a: { size: 1, data: Q },
          sz: { size: 1, data: Y },
        }),
        K = new rt(o, {
          vertex:
            "attribute vec3 position;attribute float a;attribute float sz;uniform mat4 modelViewMatrix,projectionMatrix;uniform float uDpr;varying float vA;void main(){vA=a;gl_PointSize=sz*uDpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragment:
            "precision highp float;varying float vA;void main(){float r=length(gl_PointCoord-.5)*2.;float k=smoothstep(1.,0.,r);vec3 col=vec3(.86,.8,1.)*k*vA;" +
            p +
            "}",
          uniforms: { uDpr: { value: 1 } },
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          cullFace: null,
        });
      K.setBlendFunc(o.ONE, o.ONE, o.ONE, o.ONE);
      var H = new it(o, {
          geometry: X,
          program: K,
          mode: o.POINTS,
          frustumCulled: !1,
        }),
        st = [];
      for (E = 0; E < j; E++)
        st.push([
          Math.random(),
          0.4 + Math.random() * 0.9,
          Math.random() * 2 - 1,
          1.4 + Math.random() * 2.2,
        ]);
      var at = x(o),
        tt = new J();
      (L.setParent(tt), H.setParent(tt), at.mesh.setParent(tt));
      var ot = new lt(o, {
        left: 0,
        right: 100,
        bottom: 100,
        top: 0,
        near: -300,
        far: 300,
      });
      return {
        scene: tt,
        cam: ot,
        mesh: L,
        prog: V,
        geo: N,
        motes: H,
        mg: X,
        mp: G,
        ma: Q,
        ms: Y,
        seed: st,
        R: at,
        pts: null,
        nodes: [],
        mprog: K,
        N: w,
        lit: [0, 0, 0, 0],
        fired: [0, 0, 0, 0],
      };
    }
    function x(o) {
      var w = 6,
        C = new Float32Array(w * 3),
        P = new Float32Array(w).fill(2),
        M = new Float32Array(w).fill(60),
        y = new $(o, {
          position: { size: 3, data: C },
          age: { size: 1, data: P },
          mx: { size: 1, data: M },
        }),
        O = new rt(o, {
          vertex:
            "attribute vec3 position;attribute float age;attribute float mx;uniform mat4 modelViewMatrix,projectionMatrix;uniform float uDpr;varying float vAge;void main(){vAge=age;gl_PointSize=(8.+mx*clamp(age,0.,1.))*uDpr;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragment:
            "precision highp float;varying float vAge;void main(){if(vAge>1.)discard;float r=length(gl_PointCoord-.5)*2.;float ring=smoothstep(.12,0.,abs(r-clamp(vAge*.92+.08,0.,1.)));float k=ring*(1.-vAge)*(1.-vAge);vec3 col=vec3(.8,.72,1.)*k;" +
            p +
            "}",
          uniforms: { uDpr: { value: 1 } },
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          cullFace: null,
        });
      O.setBlendFunc(o.ONE, o.ONE, o.ONE, o.ONE);
      var E = new it(o, {
        geometry: y,
        program: O,
        mode: o.POINTS,
        frustumCulled: !1,
      });
      return {
        mesh: E,
        g: y,
        p: C,
        age: P,
        mx: M,
        pr: O,
        K: w,
        fire: function (A, N, V, L) {
          ((C[A * 3] = N), (C[A * 3 + 1] = V), (P[A] = 0), (M[A] = L || 60));
        },
        step: function (A) {
          for (var N = 0; N < w; N++) P[N] <= 1.5 && (P[N] += A * 0.9);
          ((y.attributes.age.needsUpdate = !0),
            (y.attributes.position.needsUpdate = !0),
            (y.attributes.mx.needsUpdate = !0));
        },
      };
    }
    function v(o, w, C, P) {
      for (
        var M = m(w, C, o.N),
          y = o.geo.attributes.position.data,
          O = o.geo.attributes.nrm.data,
          E = 0;
        E <= o.N;
        E++
      ) {
        var A = M[Math.max(E - 1, 0)],
          N = M[Math.min(E + 1, o.N)],
          V = N[0] - A[0],
          L = N[1] - A[1],
          j = Math.hypot(V, L) || 1,
          G = -L / j,
          Q = V / j;
        (y.set([M[E][0], M[E][1], 0], E * 6),
          y.set([M[E][0], M[E][1], 0], E * 6 + 3),
          O.set([G, Q], E * 4),
          O.set([G, Q], E * 4 + 2));
      }
      ((o.geo.attributes.position.needsUpdate = !0),
        (o.geo.attributes.nrm.needsUpdate = !0),
        (o.pts = M),
        o.cam.orthographic({
          left: 0,
          right: w,
          bottom: C,
          top: 0,
          near: -300,
          far: 300,
        }));
      var Y = P.querySelector(":scope>.phase-diagram"),
        X = Y.getBoundingClientRect();
      ((o.nodeEls = [].slice.call(Y.querySelectorAll(".diagram-node"))),
        (o.nodeT = o.nodeEls.map(function (K) {
          for (
            var H = K.getBoundingClientRect(),
              st = H.left + H.width / 2 - X.left,
              at = H.top + H.height / 2 - X.top,
              tt = 0,
              ot = 1e9,
              ct = 0;
            ct <= o.N;
            ct++
          ) {
            var Rt = Math.hypot(M[ct][0] - st, M[ct][1] - at);
            Rt < ot && ((ot = Rt), (tt = ct));
          }
          return { t: tt / o.N, x: st, y: at };
        })),
        (o.uW = w < 500 ? 5.5 : 7));
    }
    function b(o, w, C, P) {
      var M = 9,
        y = w % M,
        O = y < 0.5 ? 0 : c((y - 0.5) / 4.6) * 1;
      ((O = Math.min(O, 1.02)), y < 0.5 && (O = -0.1));
      var E = y > 8.2 ? Math.max(0, 1 - (y - 8.2) / 0.8) : 1;
      (y < 0.5 && (E = 0),
        (o.prog.uniforms.uHead.value = O),
        (o.prog.uniforms.uTime.value = w),
        (o.prog.uniforms.uFade.value = Math.min(
          1,
          E * (y < 0.9 ? (y - 0.5) / 0.4 : 1),
        )),
        (o.prog.uniforms.uW.value = o.uW));
      for (var A = 0; A < o.nodeT.length; A++) {
        var N = o.nodeT[A];
        (O >= N.t &&
          !o.fired[A] &&
          y < 8 &&
          ((o.fired[A] = 1), o.R.fire(A, N.x, N.y, 70), (o.lit[A] = 1)),
          y < 0.5 && (o.fired[A] = 0));
        var V = y > 8.2 ? 0.2 : o.fired[A] ? 1 : 0;
        ((o.lit[A] += (V - o.lit[A]) * Math.min(1, C * 6)),
          o.nodeEls[A] &&
            o.nodeEls[A].style.setProperty("--lit", o.lit[A].toFixed(3)));
      }
      (o.R.step(C),
        (o.R.pr.uniforms.uDpr.value = P),
        (o.mprog.uniforms.uDpr.value = P));
      var L = o.pts.length - 1,
        j = o.seed.length;
      for (A = 0; A < j; A++) {
        var G = o.seed[A],
          Q = (G[0] + w * 0.05 * G[1]) % 1,
          Y = Math.min(L, Math.floor(Q * L)),
          X = o.pts[Y],
          K = o.pts[Math.min(L, Y + 1)],
          H = K[0] - X[0],
          st = K[1] - X[1],
          at = Math.hypot(H, st) || 1,
          tt = G[2] * (8 + 6 * Math.sin(w * G[3] + A));
        ((o.mp[A * 3] = X[0] - (st / at) * tt),
          (o.mp[A * 3 + 1] = X[1] + (H / at) * tt),
          (o.ms[A] = (1.2 + G[1] * 1.8) * F));
        var ot = Q < O ? 1 : 0;
        o.ma[A] =
          ot * E * (0.35 + 0.5 * Math.sin(w * G[3] * 1.3 + A * 2) * 0.5 + 0.25);
      }
      ((o.mg.attributes.position.needsUpdate = !0),
        (o.mg.attributes.a.needsUpdate = !0),
        (o.mg.attributes.sz.needsUpdate = !0));
    }
    var F = 1;
    function _(o) {
      var w = new pt(o, {
          radius: 1,
          tube: 0.055,
          radialSegments: 12,
          tubularSegments: 120,
        }),
        C = new rt(o, {
          vertex:
            "attribute vec3 position;attribute vec3 normal;attribute vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;varying vec2 vUv;varying vec3 vN;void main(){vUv=uv;vN=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
          fragment:
            "precision highp float;varying vec2 vUv;varying vec3 vN;uniform float uP,uTime,uFade;void main(){float a=vUv.x;vec3 n=normalize(vN);float fr=pow(1.-abs(n.z),2.2);float lt=.35+.65*max(dot(n,normalize(vec3(.4,.7,.6))),0.);float tick=smoothstep(.55,.9,abs(fract(a*24.)-.5)*2.*-1.+1.)*0.;float tk=1.-smoothstep(.0,.1,abs(fract(a*24.+.5)-.5));float lit=step(a,uP);float d=mod(uP-a+1.,1.);float comet=exp(-d*14.)*step(.0,uP-.001)*(uP<1.?1.:0.);vec3 col=vec3(.2,.13,.45)*lt*.9+vec3(.6,.5,.95)*fr*.8+vec3(.75,.65,1.)*tk*(.3+.9*lit)+vec3(.95,.9,1.)*comet*1.4;col*=uFade;" +
            p +
            "}",
          uniforms: {
            uP: { value: 0 },
            uTime: { value: 0 },
            uFade: { value: 1 },
          },
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          cullFace: null,
        });
      C.setBlendFunc(o.ONE, o.ONE, o.ONE, o.ONE);
      var P = new it(o, { geometry: w, program: C, frustumCulled: !1 }),
        M = x(o),
        y = new J();
      (P.setParent(y), M.mesh.setParent(y));
      var O = new lt(o, {
        left: 0,
        right: 100,
        bottom: 100,
        top: 0,
        near: -400,
        far: 400,
      });
      return { scene: y, cam: O, ring: P, prog: C, R: M };
    }
    function S(o, w, C, P) {
      o.cam.orthographic({
        left: 0,
        right: w,
        bottom: C,
        top: 0,
        near: -400,
        far: 400,
      });
      var M = P.querySelector(":scope .jam-diagram"),
        y = M.querySelector(".diagram-core"),
        O = M.getBoundingClientRect(),
        E = y.getBoundingClientRect();
      ((o.cx = E.left + E.width / 2 - O.left),
        (o.cy = E.top + E.height / 2 - O.top),
        (o.rad = Math.max(
          24,
          Math.min(C * 0.5, E.width * 1.05, 82, o.cx - 12),
        )));
    }
    function z(o, w, C, P) {
      var M = 10,
        y = w % M,
        O = Math.min(1, Math.max(0, (y - 0.4) / 7.6)),
        E = y < 0.4 ? y / 0.4 : y > 9.3 ? Math.max(0, 1 - (y - 9.3) / 0.7) : 1;
      (o.ring.position.set(o.cx, o.cy, 0),
        o.ring.scale.set(o.rad, o.rad, o.rad),
        (o.ring.rotation.x = 1.05),
        (o.ring.rotation.y = 0.18 * Math.sin(w * 0.4)),
        (o.ring.rotation.z = w * 0.28),
        (o.prog.uniforms.uP.value = O >= 1 ? 1.01 : O),
        (o.prog.uniforms.uTime.value = w),
        (o.prog.uniforms.uFade.value = E),
        o.lastC !== void 0 &&
          o.lastC < 7.9 &&
          y >= 7.9 &&
          o.R.fire(0, o.cx, o.cy, o.rad * 3.2),
        (o.lastC = y),
        (o.R.pr.uniforms.uDpr.value = P),
        o.R.step(C));
    }
    function R(o) {
      var w = new dt(o, { width: 1, height: 1, depth: 1 }),
        C = new rt(o, {
          vertex:
            "attribute vec3 position;attribute vec3 normal;attribute vec2 uv;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;varying vec2 vUv;varying vec3 vN;varying vec3 vV;void main(){vUv=uv;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}",
          fragment:
            "precision highp float;varying vec2 vUv;varying vec3 vN;varying vec3 vV;uniform vec3 uL;uniform float uFade;void main(){vec3 n=normalize(vN);float l=max(dot(n,normalize(uL)),0.);float fr=pow(1.-abs(dot(n,normalize(vV))),2.5);float e=min(min(vUv.x,1.-vUv.x),min(vUv.y,1.-vUv.y));float edge=smoothstep(.09,0.,e);vec3 col=vec3(.42,.28,.78)*(.1+.5*l)+vec3(.82,.74,1.)*(edge*(.55+.5*l)+fr*.35*(.4+l));col*=uFade;" +
            p +
            "}",
          uniforms: { uL: { value: [0.5, 0.7, 0.6] }, uFade: { value: 1 } },
          transparent: !0,
          depthTest: !1,
          depthWrite: !1,
          cullFace: null,
        });
      C.setBlendFunc(o.ONE, o.ONE, o.ONE, o.ONE);
      var P = new J(),
        M = new J();
      M.setParent(P);
      for (var y = [], O = 0; O < 8; O++) {
        var E = new it(o, { geometry: w, program: C, frustumCulled: !1 });
        E.setParent(M);
        var A = O & 1 ? 0.5 : -0.5,
          N = O & 2 ? 0.5 : -0.5,
          V = O & 4 ? 0.5 : -0.5;
        y.push({
          m: E,
          x: A,
          y: N,
          z: V,
          dx: (A < 0 ? -1 : 1) * (5 + Math.random() * 3),
          dy: (Math.random() * 2 - 1) * 2.5,
          dz: (Math.random() * 2 - 1) * 3,
          rx: (Math.random() * 2 - 1) * 3,
          ry: (Math.random() * 2 - 1) * 3,
          del: O * 0.13,
        });
      }
      var L = new lt(o, { fov: 30, near: 0.1, far: 60 });
      return (
        L.position.set(0, 0, 9),
        L.lookAt([0, 0, 0]),
        { scene: P, root: M, vox: y, prog: C, cam: L }
      );
    }
    function k(o, w, C) {
      (o.cam.perspective({ aspect: w / C, fov: 30 }), (o.scl = 1.22));
    }
    function D(o, w, C) {
      var P = 14,
        M = w % P,
        y = 0;
      M > 10 &&
        M < 12.8 &&
        ((y = 0.5 * Math.sin((Math.PI * (M - 10)) / 2.8)), (y = y * y));
      for (var O = M > 13.2 ? c((M - 13.2) / 0.8) : 0, E = 0; E < 8; E++) {
        var A = o.vox[E],
          N = f((M - 0.2 - A.del) / 1.5),
          V = 1 - N,
          L = 1 + y;
        (A.m.position.set(
          A.x * L + A.dx * V + A.dx * O * 0,
          A.y * L + A.dy * V,
          A.z * L + A.dz * V,
        ),
          (A.m.rotation.x = A.rx * V),
          (A.m.rotation.y = A.ry * V),
          (A.m.rotation.z = 0));
        var j = 0.94 * Math.min(1, 0.4 + N * 0.6) * (1 - O * 0);
        A.m.scale.set(j, j, j);
      }
      var G = M < 0.2 ? 0 : M > 13.2 ? 1 - c((M - 13.2) / 0.8) : 1;
      if (
        ((o.prog.uniforms.uFade.value = Math.min(
          1,
          G * (M < 0.5 ? (M - 0.2) / 0.3 : 1),
        )),
        M > 13.2)
      )
        for (E = 0; E < 8; E++) {
          var Q = o.vox[E];
          Q.m.scale.set(0.94 * (1 - c((M - 13.2) / 0.8) * 0), 0.94, 0.94);
        }
      ((o.root.rotation.y = w * 0.55),
        (o.root.rotation.x = 0.55 + 0.08 * Math.sin(w * 0.6)),
        o.root.scale.set(o.scl, o.scl, o.scl),
        (o.prog.uniforms.uL.value = [
          Math.cos(w * 0.9) * 0.8,
          0.7,
          Math.sin(w * 0.9) * 0.8 + 0.7,
        ]));
    }
    function B(o) {
      return o
        ? o.querySelector(":scope>.phase-diagram")
          ? 0
          : o.querySelector(".jam-diagram")
            ? 1
            : o.querySelector("svg.phase-art")
              ? 2
              : -1
        : -1;
    }
    function U(o, w) {
      return w === 0
        ? o.querySelector(":scope>.phase-diagram")
        : w === 1
          ? o.querySelector(".jam-diagram")
          : o.querySelector("svg.phase-art");
    }
    function W() {
      if (!(s.on || s.failed)) {
        var o = document.querySelector(".workflow");
        if (!(!o || !n(o))) {
          if (!h() || a()) {
            s.failed = !0;
            return;
          }
          try {
            var w = document.createElement("canvas");
            ((w.className = "orp-gl-cv"),
              w.setAttribute("aria-hidden", "true"));
            var C = innerWidth < 760 ? 1.5 : 2,
              P = new ft({
                canvas: w,
                alpha: !0,
                premultipliedAlpha: !0,
                antialias: !0,
                dpr: Math.min(devicePixelRatio || 1, C),
                powerPreference: "low-power",
              });
            ((s.r = P),
              (s.gl = P.gl),
              (s.cv = w),
              s.gl.clearColor(0, 0, 0, 0),
              (s.scenes = {}),
              (s.kind = -1),
              (s.panel = null),
              (s.on = !0),
              (s.fr = 0),
              (s.sum = 0),
              (s.t0 = performance.now()),
              (s.last = s.t0),
              (s.idleAt = 0),
              w.addEventListener("webglcontextlost", function (M) {
                (M.preventDefault(), q(!0));
              }),
              T());
          } catch (M) {
            ((s.failed = !0), q(!1));
          }
        }
      }
    }
    function q(o) {
      ((s.on = !1),
        cancelAnimationFrame(s.raf),
        (s.raf = 0),
        e.classList.remove("orp-gl"),
        s.cv && s.cv.parentNode && s.cv.parentNode.removeChild(s.cv));
      try {
        var w = s.gl && s.gl.getExtension("WEBGL_lose_context");
        w && w.loseContext();
      } catch (C) {}
      ((s.r = null),
        (s.gl = null),
        (s.cv = null),
        (s.scenes = {}),
        (s.kind = -1),
        (s.panel = null),
        o && (s.failed = !0));
    }
    function T() {
      s.raf = requestAnimationFrame(T);
      var o = performance.now(),
        w = e.classList.contains("orp-wf-off") || document.hidden;
      if (w) {
        (s.idleAt || (s.idleAt = o), o - s.idleAt > 3e4 && q(!1));
        return;
      }
      s.idleAt = 0;
      var C = innerWidth < 760 ? 30 : 15;
      if (!(o - s.last < C)) {
        var P = Math.min((o - s.last) / 1e3, 0.1);
        s.last = o;
        var M = document.querySelector(".work-panel:not([hidden])"),
          y = B(M);
        if (!M || y < 0 || !M.offsetWidth) {
          (s.cv && (s.cv.style.display = "none"), e.classList.remove("orp-gl"));
          return;
        }
        var O = U(M, y);
        if (O) {
          if (
            M !== s.panel ||
            y !== s.kind ||
            !s.cv.parentNode ||
            s.cv.parentNode !== M
          ) {
            ((s.panel = M),
              (s.kind = y),
              M.appendChild(s.cv),
              (s.rect = 0),
              (s.sceneDirty = !0),
              (s.t0 = o));
            var E = s.scenes[y];
            E && ((E.lastC = void 0), E.fired && (E.fired = [0, 0, 0, 0]));
          }
          var A = M.getBoundingClientRect(),
            N = O.getBoundingClientRect(),
            V = Math.round(N.width),
            L = Math.round(N.height);
          if (!(V < 10 || L < 10)) {
            var j = Math.round(N.left - A.left),
              G = Math.round(N.top - A.top);
            if (s.sceneDirty || V !== s.W || L !== s.H) {
              ((s.W = V), (s.H = L), (s.sceneDirty = !1));
              var Q = s.cv.style;
              ((Q.display = "block"),
                (Q.position = "absolute"),
                (Q.left = j + "px"),
                (Q.top = G + "px"),
                (Q.width = V + "px"),
                (Q.height = L + "px"),
                s.r.setSize(V, L));
              var Y = s.scenes[y];
              (Y ||
                ((Y = s.scenes[y] =
                  y === 0 ? g(s.gl) : y === 1 ? _(s.gl) : R(s.gl)),
                (Y.born = o)),
                y === 0 ? v(Y, V, L, M) : y === 1 ? S(Y, V, L, M) : k(Y, V, L),
                (s.s = Y));
            } else ((s.cv.style.left = j + "px"), (s.cv.style.top = G + "px"));
            var X = s.s;
            if (X) {
              var K = (o - s.t0) / 1e3,
                H = s.r.dpr;
              if (
                ((F = H > 1 ? 1.1 : 1),
                y === 0 ? b(X, K, P, H) : y === 1 ? z(X, K, P, H) : D(X, K, P),
                s.r.render({ scene: X.scene, camera: X.cam }),
                e.classList.add("orp-gl"),
                !r &&
                  (s.fr++,
                  s.fr > 8 &&
                    s.fr <= 70 &&
                    ((s.sum += o - s.lastNow || 16),
                    s.fr === 70 && s.sum / 62 > (innerWidth < 760 ? 45 : 34))))
              ) {
                q(!0);
                return;
              }
              s.lastNow = o;
            }
          }
        }
      }
    }
    function et() {
      var o = document.querySelector(".workflow");
      if (!o || !n(o)) return setTimeout(et, 500);
      new IntersectionObserver(
        function (w) {
          w[0].isIntersecting && W();
        },
        { rootMargin: "500px" },
      ).observe(o);
    }
    document.readyState === "complete"
      ? setTimeout(et, 800)
      : addEventListener("load", function () {
          setTimeout(et, 800);
        });
  })();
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
        if (options.skipArabic && location.pathname.indexOf("/ar") === 0)
            return true;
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
 * renders. Arabic pages keep their server navigation.
 */
window.__orpBuildNav = () => window.__orpBuildNavCore({ skipArabic: true });
"use strict";
/**
 * Old-domain links: pages that exist on this site stay local, the rest go to the
 * under-construction page. Runs again whenever React adds or replaces links.
 */
(function () {
    const PAGES = {
        "/en/": true,
        "/en/games/": true,
        "/en/news/": true,
        "/en/about/": true,
        "/en/join/": true,
        "/en/seasons/": true,
        "/en/news/brackeys-game-jam-2026-2/": true,
        "/en/news/gmtk-game-jam-2026/": true,
        "/en/news/orpita-mini-game-jam-2026/": true,
        "/en/news/gmtk-game-jam-2025/": true,
        "/en/news/fcai-gd-club-jam-3/": true,
    };
    const OLD_DOMAIN = /^https?:\/\/orpita-studio\.web\.app(\/[^#?]*)?([#?].*)?$/;
    let pending = 0;
    function fix() {
        pending = 0;
        document
            .querySelectorAll('a[href*="orpita-studio.web.app"]')
            .forEach((link) => {
            var _a;
            const match = OLD_DOMAIN.exec((_a = link.getAttribute("href")) !== null && _a !== void 0 ? _a : "");
            if (!match)
                return;
            const path = match[1] || "/";
            link.setAttribute("href", PAGES[path] ? path + (match[2] || "") : "/en/under-construction/");
        });
    }
    function schedule() {
        if (!pending)
            pending = window.setTimeout(fix, 60);
    }
    fix();
    new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
})();
