/**
 * Builds the site footer: brand block, social icons, link columns and the bottom line.
 * Used by every page, so the markup lives here instead of in each page component.
 */
window.__orpBuildFoot = function (locale: string, copy?: string): HTMLElement {
  const base = "/" + locale + "/";
  const DISCORD = "https://discord.gg/9afUNNWVM6";
  const DISCORD_SERVER_ID = "1546927242896998442";
  const UNDER_CONSTRUCTION = "/en/under-construction/";
  /* The press kit is a Drive folder, not a page: absolute, opened in its own tab, never
     rewritten to a locale path. */
  const PRESSKIT = "https://drive.google.com/drive/folders/1AbD3GUGil3eUmGOLwBDCExIrHnAJOb4M";
  const ICONS: Record<string, string> = {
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
  const SOCIALS: [key: string, href: string, label: string][] = [
    ["mail", "mailto:orpitastudios@gmail.com", "Email"],
    ["fb", "https://www.facebook.com/OrpitaCommunity", "Facebook"],
    ["ig", "https://www.instagram.com/orpita_community/", "Instagram"],
    ["li", "https://www.linkedin.com/company/orpita-community/", "LinkedIn"],
    ["yt", "https://www.youtube.com/@orpita-community", "YouTube"],
    ["itch", "https://orpita-community.itch.io/", "itch.io"],
    ["gh", "https://github.com/Orpita-Community", "GitHub"],
    ["dc", DISCORD, "Discord"],
  ];

  function icon(key: string): string {
    return (
      '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
      ICONS[key] +
      "</svg>"
    );
  }

  function column(title: string, links: string): string {
    return '<div class="of-col"><h4>' + title + "</h4>" + links + "</div>";
  }

  function link(href: string, text: string): string {
    return '<a href="' + href + '">' + text + "</a>";
  }

  /** A link that leaves the site: new tab, no opener, no locale rewriting. */
  function extLink(href: string, text: string): string {
    return '<a href="' + href + '" target="_blank" rel="noopener noreferrer">' + text + "</a>";
  }

  const socials = SOCIALS.map(([key, href, label]) => {
    const external = href.indexOf("http") === 0;
    return (
      '<a class="of-ic" href="' +
      href +
      '"' +
      (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
      ' aria-label="' +
      label +
      '" title="' +
      label +
      '">' +
      icon(key) +
      "</a>"
    );
  }).join("");

  /* The Discord mark in brand blurple. The block header shows the real logo, filled; the social
     row above keeps the monochrome outline glyph the other icons use. */
  const DC_BRAND =
    '<svg class="of-dc-mark" viewBox="0 0 24 24" fill="#5865F2" aria-hidden="true"><path d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.009c.12.099.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.04.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.055c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.029zM8.02 15.331c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.211 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>';

  const element = document.createElement("div");
  element.className = "orp-foot";
  element.innerHTML =
    '<div class="of-top"><div class="of-brand"><img src="/images/orpita.webp" alt="Orpita"><b>Orpita Community</b><p>A community for game makers</p><div class="of-icons">' +
    socials +
    "</div></div>" +
    column(
      "Explore",
      link(base + "games/", "Games") +
        link(base + "news/", "News") +
        link(base + "#story", "Our Story") +
        link(base + "about/", "About"),
    ) +
    column(
      "Community",
      link(base + "join/", "Join Orpita") +
        link(base + "seasons/", "Seasons") +
        link(UNDER_CONSTRUCTION, "Collaboration") +
        link(UNDER_CONSTRUCTION, "Orpita Game Jam"),
    ) +
    column(
      "Resources",
      link(base + "game-research/", "Game industry research") +
        extLink(PRESSKIT, "Presskit") +
        link("/en/privacy/", "Privacy"),
    ) +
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
  const dcName = element.querySelector<HTMLElement>("[data-of-dc-name]");
  const dcCount = element.querySelector<HTMLElement>("[data-of-dc-count]");
  const dcBody = element.querySelector<HTMLElement>("[data-of-dc-body]");
  const dcMembers = element.querySelector<HTMLElement>("[data-of-dc-members]");
  const dcChans = element.querySelector<HTMLElement>("[data-of-dc-chans]");
  const dcChanList = element.querySelector<HTMLElement>("[data-of-dc-chan-list]");
  const dcOnlineLabel = element.querySelector<HTMLElement>("[data-of-dc-online-label]");
  const dcDot = element.querySelector<HTMLElement>("[data-of-dc-dot]");

  type WidgetMember = { username?: string; avatar_url?: string; status?: string };
  type WidgetChannel = { name?: string };

  fetch("https://discord.com/api/guilds/" + DISCORD_SERVER_ID + "/widget.json")
    .then((res) => (res.ok ? res.json() : null))
    .then(
      (data:
        | { name?: string; presence_count?: number; members?: WidgetMember[]; channels?: WidgetChannel[] }
        | null) => {
        if (!data) return;
        if (data.name && dcName) dcName.textContent = data.name;
        const online = data.presence_count ?? (data.members ? data.members.length : 0);
        if (dcCount) dcCount.textContent = online === 1 ? "1 Online" : online > 0 ? online + " Online" : "Join the server";
        if (dcDot) dcDot.dataset.live = online > 0 ? "true" : "false";

        const members = (data.members ?? []).slice(0, 4);
        if (dcMembers && members.length) {
          dcMembers.innerHTML = members
            .map((m) => {
              const name = (m.username ?? "Member").replace(/[<>&]/g, "");
              const avatar = m.avatar_url
                ? '<img src="' + m.avatar_url + '" alt="" loading="lazy" decoding="async">'
                : '<span class="of-dc-av of-dc-av-empty" aria-hidden="true"></span>';
              return '<li class="of-dc-member">' + avatar + '<span class="of-dc-mname">' + name + "</span></li>";
            })
            .join("");
        }
        if (dcOnlineLabel && !members.length) dcOnlineLabel.hidden = true;
        if (dcBody && (members.length || (data.channels ?? []).length)) dcBody.hidden = false;

        const chans = (data.channels ?? []).slice(0, 3);
        if (dcChanList && dcChans && chans.length) {
          dcChanList.innerHTML = chans
            .map(
              (c) =>
                '<li class="of-dc-chan"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg><span>' +
                (c.name ?? "Voice").replace(/[<>&]/g, "") +
                "</span></li>",
            )
            .join("");
          dcChans.hidden = false;
        }
      },
    )
    .catch(() => {
      /* offline or blocked: the button still works */
    });

  const copyLine = element.querySelector(".of-bot span");
  if (copyLine) copyLine.textContent = copy || "© Orpita Community";
  const toTop = element.querySelector<HTMLAnchorElement>(".of-up");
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
