"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";

const copy = {
  en: { onlineOne: "1 Online", online: (n: number) => `${n} Online`, joinServer: "Join the server", onlineLabel: "Online", member: "Member", voice: "Voice", joinDiscord: "Join Discord" },
  ar: { onlineOne: "1 أونلاين", online: (n: number) => `${n} أونلاين`, joinServer: "انضم للسيرفر", onlineLabel: "أونلاين", member: "عضو", voice: "صوتي", joinDiscord: "انضم لـDiscord" },
};

type Member = { username?: string; avatar_url?: string };
type Channel = { name?: string };
type Widget = { name?: string; presence_count?: number; members?: Member[]; channels?: Channel[] };

/* The Discord mark, filled. The social row above keeps the monochrome outline glyph. */
const BRAND =
  '<path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z"/>';

/**
 * Live Discord block in the footer: renders the widget layout on the server and fills in the
 * server name, who is online and the voice channels once Discord answers. If the request fails
 * the block keeps the plain "Join the server" state and the button still works.
 */
export default function DiscordWidget({ invite, serverId, locale }: { invite: string; serverId: string; locale?: Locale }) {
  const [data, setData] = useState<Widget | null>(null);
  const [lang, setLang] = useState<Locale>(locale ?? "en");
  useEffect(() => {
    if (!locale && document.documentElement.lang === "ar") setLang("ar");
  }, [locale]);
  const t = copy[lang];

  useEffect(() => {
    /* Give up after six seconds so a slow or blocked request never leaves the block half loaded. */
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6000);
    fetch(`https://discord.com/api/guilds/${serverId}/widget.json`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json: Widget | null) => {
        if (json) setData(json);
      })
      .catch(() => {
        /* offline, blocked or too slow: the join button still works */
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [serverId]);

  const online = data ? (data.presence_count ?? data.members?.length ?? 0) : 0;
  const members = (data?.members ?? []).slice(0, 4);
  const channels = (data?.channels ?? []).slice(0, 3);

  return (
    <div className="of-dc">
      <div className="of-dc-head">
        <span className="of-dc-logo">
          <svg className="of-dc-mark" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BRAND }} />
        </span>
        <span className="of-dc-txt">
          <b>{data?.name || "Orpita Discord"}</b>
          <small className="of-dc-status">
            <i className="of-dc-dot" data-live={online > 0 ? "true" : "false"} aria-hidden="true" />
            <span>{online === 1 ? t.onlineOne : online > 0 ? t.online(online) : t.joinServer}</span>
          </small>
        </span>
      </div>
      <div className="of-dc-body" hidden={!members.length && !channels.length}>
        <p className="of-dc-label" hidden={!members.length}>
          {t.onlineLabel}
        </p>
        <ul className="of-dc-members">
          {members.map((member, index) => (
            <li className="of-dc-member" key={`${member.username ?? "member"}-${index}`}>
              {member.avatar_url ? (
                <img src={member.avatar_url} alt="" loading="lazy" decoding="async" />
              ) : (
                <span className="of-dc-av of-dc-av-empty" aria-hidden="true" />
              )}
              <span className="of-dc-mname">{member.username || t.member}</span>
            </li>
          ))}
        </ul>
        <div className="of-dc-chans" hidden={!channels.length}>
          <p className="of-dc-label">{t.voice}</p>
          <ul className="of-dc-chan-list">
            {channels.map((channel, index) => (
              <li className="of-dc-chan" key={`${channel.name ?? "voice"}-${index}`}>
                <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round">
                  <path d="M11 5 6 9H3v6h3l5 4z" />
                  <path d="M15.5 8.5a5 5 0 0 1 0 7" />
                </svg>
                <span>{channel.name || t.voice}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <a className="of-dc-btn" href={invite} target="_blank" rel="noopener noreferrer">
        {t.joinDiscord}
      </a>
    </div>
  );
}
