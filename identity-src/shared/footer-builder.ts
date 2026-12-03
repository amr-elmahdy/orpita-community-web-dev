/**
 * Builds the site footer: brand block, social icons, link columns and the bottom line.
 * Used by every page, so the markup lives here instead of in each page component.
 */
window.__orpBuildFoot = function (locale: string, copy?: string): HTMLElement {
  const base = "/" + locale + "/";
  const DISCORD = "https://discord.gg/9afUNNWVM6";
  const DISCORD_SERVER_ID = "1546927242896998442";
  const UNDER_CONSTRUCTION = "/en/under-construction/";
  const ICONS: Record<string, string> = {
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    ig: '<rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    itch: '<path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258A4 4 0 0 0 17.32 5z"/>',
    gh: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
    yt: '<path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3z"/>',
    li: '<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
    dc: '<path d="M8.5 8.5a7.5 7.5 0 0 1 7 0"/><path d="M6.6 10.2c2.9-1.4 7.9-1.4 10.8 0"/><path d="M17.6 9.6c1.4 2 2.4 4.6 2.4 7.4-1.6 1.4-3.6 2.2-5.4 2.6l-.8-1.6"/><path d="M6.4 9.6C5 11.6 4 14.2 4 17c1.6 1.4 3.6 2.2 5.4 2.6l.8-1.6"/><circle cx="9.5" cy="14" r="1"/><circle cx="14.5" cy="14" r="1"/>',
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
      link(UNDER_CONSTRUCTION, "Game-dev research") +
        link(UNDER_CONSTRUCTION, "Presskit") +
        link("/en/privacy/", "Privacy"),
    ) +
    '<div class="of-dc">' +
    '<a class="of-dc-head" href="' + DISCORD + '" target="_blank" rel="noopener noreferrer">' +
    '<span class="of-dc-logo">' + icon("dc") + "</span>" +
    '<span class="of-dc-txt"><b data-of-dc-name>Orpita Discord</b>' +
    '<small data-of-dc-count>Join the server</small></span>' +
    "</a>" +
    '<p class="of-dc-note">Chat, jams and season updates, every day.</p>' +
    '<a class="of-dc-btn" href="' + DISCORD + '" target="_blank" rel="noopener noreferrer">Join the Discord</a>' +
    "</div>" +
    "</div>" +
    '<div class="of-bot"><span></span><a href="#top" class="of-up"></a></div>';

  /* Server preview: the widget JSON only carries the name and who is online. When it is
     empty or the fetch fails the block keeps the plain join button. */
  const dcName = element.querySelector<HTMLElement>("[data-of-dc-name]");
  const dcCount = element.querySelector<HTMLElement>("[data-of-dc-count]");
  fetch("https://discord.com/api/guilds/" + DISCORD_SERVER_ID + "/widget.json")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { name?: string; presence_count?: number } | null) => {
      if (!data) return;
      if (data.name && dcName) dcName.textContent = data.name;
      const online = data.presence_count ?? 0;
      if (dcCount) {
        dcCount.textContent = online > 0 ? online + (online === 1 ? " online now" : " online now") : "Be the first to say hi";
      }
    })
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
