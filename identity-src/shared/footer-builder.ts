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
    '<svg class="of-dc-mark" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/></svg>';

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
        link(base + "contact/", "Contact") +
        link(base + "terms/", "Terms") +
        link(base + "code-of-conduct/", "Code of Conduct") +
        link(base + "privacy/", "Privacy"),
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
