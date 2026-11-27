import { useId } from "react";

/** Eight illustrated characters (people and a penguin), each with its own look. Index 0..7 is stored on the comment. */
const INK = "#2a1d3a";

/** Shared head: ears, neck, face, eyes, brows, nose, mouth. Hair and accessories are drawn around it per character. */
function Face({ skin, shade, iris = "#4a3426", brow = "#3a2a22", mouth = "smile", blush = true, lids = false }: { skin: string; shade: string; iris?: string; brow?: string; mouth?: "smile" | "grin" | "smirk" | "calm" | "open"; blush?: boolean; lids?: boolean }) {
  return (
    <g>
      <rect x="21" y="30" width="6" height="8" rx="2.4" fill={shade} />
      <circle cx="14.9" cy="24.4" r="2.1" fill={skin} />
      <circle cx="33.1" cy="24.4" r="2.1" fill={skin} />
      <ellipse cx="24" cy="23.4" rx="9.2" ry="10.6" fill={skin} />
      {blush && (
        <g fill="#ff7b8f" opacity=".28">
          <ellipse cx="18.3" cy="28" rx="2.3" ry="1.4" />
          <ellipse cx="29.7" cy="28" rx="2.3" ry="1.4" />
        </g>
      )}
      {lids ? (
        <g stroke={INK} strokeWidth="1.5" fill="none" strokeLinecap="round">
          <path d="M18.2 24.6q2-2 4 0" />
          <path d="M26 24.6q2-2 4 0" />
        </g>
      ) : (
        <g>
          <ellipse cx="20.2" cy="24.4" rx="2.2" ry="2.5" fill="#fff" />
          <ellipse cx="27.8" cy="24.4" rx="2.2" ry="2.5" fill="#fff" />
          <circle cx="20.4" cy="24.7" r="1.6" fill={iris} />
          <circle cx="27.6" cy="24.7" r="1.6" fill={iris} />
          <circle cx="20.4" cy="24.7" r=".8" fill={INK} />
          <circle cx="27.6" cy="24.7" r=".8" fill={INK} />
          <circle cx="21" cy="23.9" r=".55" fill="#fff" />
          <circle cx="28.2" cy="23.9" r=".55" fill="#fff" />
        </g>
      )}
      <g stroke={brow} strokeWidth="1.3" strokeLinecap="round" fill="none">
        <path d="M17.8 20.6q2.4-1.4 4.8-.2" />
        <path d="M25.4 20.4q2.4-1.2 4.8.2" />
      </g>
      <path d="M24 25.6q-1 2.4 .3 3" stroke={shade} strokeWidth="1" fill="none" strokeLinecap="round" />
      {mouth === "smile" && <path d="M21 30.6q3 2.4 6 0" stroke="#b5483f" strokeWidth="1.3" fill="none" strokeLinecap="round" />}
      {mouth === "calm" && <path d="M21.6 31q2.4 1 4.8 0" stroke="#b5483f" strokeWidth="1.3" fill="none" strokeLinecap="round" />}
      {mouth === "smirk" && <path d="M21.4 31q3.2 1.6 5.8-.8" stroke="#b5483f" strokeWidth="1.3" fill="none" strokeLinecap="round" />}
      {mouth === "grin" && (
        <g>
          <path d="M20.6 30q3.4 4 6.8 0z" fill="#8c2f3a" />
          <path d="M21.4 30.2h5.2v1.1q-2.6 1-5.2 0z" fill="#fff" />
        </g>
      )}
      {mouth === "open" && <ellipse cx="24" cy="31" rx="1.7" ry="1.4" fill="#8c2f3a" />}
    </g>
  );
}
const body = (fill: string, hi: string) => (
  <g>
    <path d="M4 49c0-8 8-12 20-12s20 4 20 12z" fill={fill} />
    <path d="M4 49c0-8 8-12 20-12-6 2-9 6-9 12z" fill={hi} opacity=".25" />
  </g>
);

const GLYPHS: { name: string; a: string; b: string; art: React.ReactNode }[] = [
  {
    // Gamer girl: long pink hair, cat-ear headset with mic, hoodie
    name: "Gamer girl",
    a: "#ffc4e1",
    b: "#b86bff",
    art: (
      <g>
        <path d="M9 22c0-10 6-15 15-15s15 5 15 15v13c0 3-2 4-4 3l-2-8V21H15v9l-2 8c-2 1-4 0-4-3z" fill="#ff5fa8" />
        {body("#2d2f4e", "#6366f1")}
        <path d="M17 38l7 5 7-5" stroke="#ff5fa8" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <Face skin="#ffd9c2" shade="#f0b79a" iris="#2d9cdb" brow="#c23b82" mouth="smile" />
        <path d="M14.4 21c1.6-7 6-9.6 10-9.6 5.4 0 9 3.4 9.6 9.6-3-3-6.6-4.6-9.8-4.6-3.4 0-6.4 1.6-9.8 4.6z" fill="#ff5fa8" />
        <path d="M17 17c3-2.6 8-3.4 13-1.2" stroke="#ff9acb" strokeWidth="1.2" fill="none" strokeLinecap="round" />
        <path d="M11.6 25c0-9 5-13.6 12.4-13.6S36.400 16 36.400 25" stroke="#1d1b2e" strokeWidth="2.200" fill="none" strokeLinecap="round" />
        <path d="M12.800 13.600l2.600-4.600 3.400 3.200zM35.200 13.600l-2.600-4.600-3.400 3.200z" fill="#1d1b2e" />
        <path d="M14 11.800l1.200-2.200 1.600 1.500zM34 11.800l-1.200-2.200-1.600 1.500z" fill="#ff8cc6" />
        <rect x="9.600" y="22.400" width="4.200" height="7.600" rx="2.100" fill="#1d1b2e" />
        <rect x="34.200" y="22.400" width="4.200" height="7.600" rx="2.100" fill="#1d1b2e" />
        <rect x="10.500" y="24" width="2.400" height="4.200" rx="1.200" fill="#ff5fa8" />
        <path d="M11.700 30c0 3.400 2.600 5.200 6.500 5.800" stroke="#1d1b2e" strokeWidth="1.300" fill="none" strokeLinecap="round" />
        <circle cx="19.200" cy="35.900" r="1.400" fill="#1d1b2e" />
        <circle cx="19.200" cy="35.900" r=".6" fill="#5ef2c3" />
      </g>
    ),
  },
  {
    // Gamer boy: spiky dark hair, red over-ear headset, stubble, orange jersey
    name: "Gamer boy",
    a: "#ffb08a",
    b: "#d63a2f",
    art: (
      <g>
        {body("#f08a24", "#ffc27a")}
        <path d="M18 38.500l6 4 6-4" stroke="#8a3d00" strokeWidth="1.600" fill="none" strokeLinecap="round" />
        <path d="M24 43v5" stroke="#8a3d00" strokeWidth="1.400" strokeLinecap="round" />
        <Face skin="#c98a5c" shade="#a96a40" iris="#2b1a10" brow="#16100c" mouth="grin" blush={false} />
        <path d="M17.600 32.500c2 3 4.200 4 6.400 4s4.400-1 6.400-4c-1 1-3.400 2-6.400 2s-5.400-1-6.400-2z" fill="#16100c" opacity=".35" />
        <path d="M14.400 22c-1-5 1-9 4.200-10.800l-1.200-3.800 4.200 2.800 1.800-4 2.200 4 3.800-2.600-.8 3.800 3.600-.8-1.600 3.600c1.800 1.800 2.600 4.600 2 7.800-1.600-3-3.600-4.800-5.800-5.400-3.600-1-8 0-10.400 5.400z" fill="#16100c" />
        <path d="M20 12.600l1.400 2.400M27 12.200l-.8 2.600" stroke="#4a4f66" strokeWidth="1" strokeLinecap="round" />
        <path d="M11.500 26c0-9 5-14.200 12.500-14.200S36.500 17 36.500 26" stroke="#2a2a33" strokeWidth="2.400" fill="none" strokeLinecap="round" />
        <rect x="9.200" y="22" width="4.800" height="8.400" rx="2.400" fill="#e0301f" />
        <rect x="34" y="22" width="4.800" height="8.400" rx="2.400" fill="#e0301f" />
        <rect x="10.300" y="24" width="2.600" height="4.400" rx="1.300" fill="#2a2a33" />
        <path d="M11.600 30.400c0 4 3 5.800 7 6.200" stroke="#2a2a33" strokeWidth="1.300" fill="none" strokeLinecap="round" />
        <rect x="18" y="35.200" width="3.800" height="2.800" rx="1.400" fill="#2a2a33" />
      </g>
    ),
  },
  {
    // Programmer: glasses with screen glow, messy brown hair, dark hoodie with </>
    name: "Programmer",
    a: "#7fe0d0",
    b: "#1b6f86",
    art: (
      <g>
        {body("#323a52", "#5b6788")}
        <path d="M16 37.500c1.600 3 4.400 4.500 8 4.500s6.400-1.500 8-4.500" stroke="#232a3d" strokeWidth="2.600" fill="none" strokeLinecap="round" />
        <path d="M20.500 42.200l-1.800 1.800 1.800 1.800M27.500 42.200l1.800 1.800-1.800 1.800M25.400 41.600l-2.800 4.600" stroke="#5ef2c3" strokeWidth="1" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <Face skin="#f1c7a4" shade="#d9a47e" iris="#3d6b4f" brow="#4a3224" mouth="smirk" />
        <path d="M14.200 21.400c-.8-6.800 3-11.400 9.600-11.400 6.200 0 10.200 3.800 10 11.600-1.200-3.800-3.200-5.800-6.200-6.400-2.400 1.600-6.400 2.600-10 2.200-1.200.6-2.600 2-3.400 4z" fill="#5b3b27" />
        <path d="M17.800 12.600c1.800-1.600 5.200-2.200 8-1.400M30 14.400l2.400 1.600" stroke="#8a5d3d" strokeWidth="1.100" fill="none" strokeLinecap="round" />
        <g fill="none" stroke="#1b2233" strokeWidth="1.400">
          <rect x="16.200" y="21.800" width="7.600" height="6" rx="2.600" fill="#9ae8ff" fillOpacity=".28" />
          <rect x="24.200" y="21.800" width="7.600" height="6" rx="2.600" fill="#9ae8ff" fillOpacity=".28" />
          <path d="M23.800 24.400h.4M16.200 24.200l-2 -.6M31.800 24.200l2-.6" strokeLinecap="round" />
        </g>
        <path d="M17.400 22.800l2 .1M25.400 22.800l2 .1" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".8" />
      </g>
    ),
  },
  {
    // Designer: sleek black bob with bangs, pen behind the ear, mustard turtleneck
    name: "Designer",
    a: "#ffe08a",
    b: "#ff9b54",
    art: (
      <g>
        {body("#e0a526", "#ffd36a")}
        <path d="M17.600 36.500c2 1.600 4 2.200 6.400 2.200s4.400-.6 6.400-2.200l.4 3.200c-2 1.800-4.200 2.600-6.800 2.600s-4.800-.8-6.800-2.600z" fill="#c78f16" />
        <Face skin="#e9b48a" shade="#cf946a" iris="#5a3a22" brow="#14111a" mouth="smile" />
        <path d="M13.200 25c-1.600-9.200 2.400-15.600 10.800-15.600S36.400 15.800 34.800 25c.200 4 1 7 2.400 9.200-2.600.8-5-.2-6.400-2.400l-.400-9c-2.400.2-5.400-.8-7-3.200-1.600 2.600-4.600 3.600-7.400 3.600l-.4 8.600c-1.400 2.200-3.800 3.200-6.400 2.400 1.400-2.200 2.200-5.200 2.400-9.200z" fill="#1c1824" />
        <path d="M16.800 15.200c3-2.600 9.400-3 14.400-.2" stroke="#4a4560" strokeWidth="1.200" fill="none" strokeLinecap="round" />
        <path d="M33.600 16.400l3.200 8.400" stroke="#ff4d6d" strokeWidth="1.800" strokeLinecap="round" />
        <path d="M36.800 24.800l.5 1.800-1.700-.6z" fill="#2a1d3a" />
        <g fill="none" stroke="#14111a" strokeWidth="1.200">
          <circle cx="20.200" cy="24.600" r="3.800" />
          <circle cx="27.800" cy="24.600" r="3.800" />
          <path d="M24 24.400h0M16.400 24.200l-1.800-.4M31.600 24.200l1.800-.4" strokeLinecap="round" />
        </g>
      </g>
    ),
  },
  {
    // Artist: orange curly hair, beret, paint smudge on the cheek, brush
    name: "Artist",
    a: "#bfe3ff",
    b: "#5b9bf0",
    art: (
      <g>
        {body("#d9534f", "#ff9a8f")}
        <path d="M13 44l4-6M33 42l3-3.600" stroke="#fff" strokeWidth="1.200" strokeLinecap="round" opacity=".5" />
        <circle cx="35" cy="41.500" r="1.300" fill="#2f80ed" />
        <circle cx="12" cy="43" r="1.100" fill="#ffd54a" />
        <circle cx="15.800" cy="45.600" r=".9" fill="#5ac26a" />
        <Face skin="#f5cfae" shade="#dcae88" iris="#2f7d66" brow="#8a3a14" mouth="open" />
        <path d="M23 29.800q2-2.200 5.600 1.800" stroke="none" fill="none" />
        <path d="M27.600 27.600l3.800.8" stroke="#2f80ed" strokeWidth="1.600" strokeLinecap="round" />
        <g fill="#e8662a">
          <circle cx="12.800" cy="24" r="3.400" />
          <circle cx="12" cy="29" r="3" />
          <circle cx="35.200" cy="24" r="3.400" />
          <circle cx="36" cy="29" r="3" />
          <circle cx="14.600" cy="19" r="3.400" />
          <circle cx="33.400" cy="19" r="3.400" />
          <circle cx="18" cy="15.600" r="3.400" />
          <circle cx="30" cy="15.600" r="3.400" />
        </g>
        <path d="M15 22.400c2.200-4.200 5.600-5.400 9.400-5.200 3.400.2 6.400 1.800 8.600 5.200-2.600-1.800-5.600-2.800-8.800-2.800s-6.400 1-9.200 2.800z" fill="#e8662a" />
        <ellipse cx="22" cy="12.200" rx="12.600" ry="4.400" fill="#1d3a6b" transform="rotate(-10 22 12.200)" />
        <path d="M11 13.400c4-5 18-6.600 26-1.200l-1 4c-6-4.400-18-3.200-24 .4z" fill="#1d3a6b" />
        <circle cx="24" cy="6.800" r="1.600" fill="#1d3a6b" />
        <path d="M39 33l-7.600 8" stroke="#8a5a2b" strokeWidth="1.600" strokeLinecap="round" />
        <path d="M31.600 40.800l-2.800 3.200 3.600-.4z" fill="#2a1d3a" />
        <path d="M38.400 32.600l.8-1.800 1.800 1z" fill="#ffd54a" />
      </g>
    ),
  },
  {
    // Music maker: afro, big studio headphones, eyes closed, notes
    name: "Music maker",
    a: "#ffb3d9",
    b: "#7c4dff",
    art: (
      <g>
        {body("#3b2f6b", "#7c6bd1")}
        <path d="M17 38.500q7 4 14 0" stroke="#ffd54a" strokeWidth="1.600" fill="none" strokeLinecap="round" />
        <circle cx="24" cy="15" r="14.800" fill="#241a1a" />
        <circle cx="11" cy="20" r="5.600" fill="#241a1a" />
        <circle cx="37" cy="20" r="5.600" fill="#241a1a" />
        <Face skin="#9a6240" shade="#7d4a2e" iris="#2b1a10" brow="#14100d" mouth="smile" lids blush={false} />
        <path d="M14.800 17.400c2.400-5.600 6-7.800 9.400-7.800 3.800 0 7.200 2.400 9.200 7.800-3-3.200-6-4.800-9.200-4.800-3.400 0-6.400 1.600-9.400 4.800z" fill="#241a1a" />
        <path d="M9.600 28c0-12 5-18.600 14.400-18.600S38.400 16 38.400 28" stroke="#ececf5" strokeWidth="2.400" fill="none" strokeLinecap="round" />
        <rect x="7.400" y="21.600" width="6" height="10" rx="3" fill="#ff4d6d" />
        <rect x="34.600" y="21.600" width="6" height="10" rx="3" fill="#ff4d6d" />
        <rect x="8.800" y="23.400" width="3.200" height="6.400" rx="1.600" fill="#2a1d3a" opacity=".35" />
        <rect x="36" y="23.400" width="3.200" height="6.400" rx="1.600" fill="#2a1d3a" opacity=".35" />
        <path d="M41.200 10V3.800l3.200-.8" stroke="#fff" strokeWidth="1.400" fill="none" strokeLinecap="round" />
        <ellipse cx="39.600" cy="10.200" rx="2" ry="1.400" fill="#fff" />
        <ellipse cx="12" cy="9" rx="1.700" ry="1.200" fill="#fff" opacity=".9" />
        <path d="M13.600 9V4.800" stroke="#fff" strokeWidth="1.200" strokeLinecap="round" opacity=".9" />
      </g>
    ),
  },
  {
    // AI: soft glowing android with a visor and circuit lines
    name: "AI",
    a: "#7bd8ff",
    b: "#2a2f9e",
    art: (
      <g>
        <path d="M4 49c0-8 8-12 20-12s20 4 20 12z" fill="#e8efff" />
        <path d="M4 49c0-8 8-12 20-12-6 2-9 6-9 12z" fill="#fff" opacity=".6" />
        <path d="M14 44h6M28 44h6M24 40v5" stroke="#6aa8ff" strokeWidth="1" strokeLinecap="round" fill="none" />
        <circle cx="24" cy="45.800" r="1.300" fill="#5ef2c3" />
        <rect x="21" y="30" width="6" height="8" rx="2" fill="#c9d6f2" />
        <path d="M14.400 26c-3.200 0-3.600 5.200 0 5.200z" fill="#c9d6f2" />
        <path d="M33.600 26c3.200 0 3.600 5.200 0 5.200z" fill="#c9d6f2" />
        <path d="M13.600 25c0-10 4.800-15 10.400-15s10.400 5 10.400 15c0 8-4 11.600-10.400 11.600S13.600 33 13.600 25z" fill="#f2f6ff" />
        <path d="M24 10c-5.600 0-10.400 5-10.400 15 0 3 .4 5.400 1.400 7.400-1-7 1-15 9-22.400z" fill="#dbe5fb" />
        <rect x="14.800" y="19.800" width="18.400" height="9" rx="4.500" fill="#141a3f" />
        <rect x="14.800" y="19.800" width="18.400" height="9" rx="4.500" fill="none" stroke="#7bd8ff" strokeWidth=".9" />
        <ellipse cx="20" cy="24.300" rx="2.700" ry="3" fill="#5ef2e0" />
        <ellipse cx="28" cy="24.300" rx="2.700" ry="3" fill="#5ef2e0" />
        <ellipse cx="20" cy="24.300" rx="1.300" ry="1.600" fill="#fff" />
        <ellipse cx="28" cy="24.300" rx="1.300" ry="1.600" fill="#fff" />
        <path d="M16.600 22q2-1.400 4.200-1" stroke="#fff" strokeWidth=".9" strokeLinecap="round" fill="none" opacity=".7" />
        <path d="M21.600 32q2.400 1.600 4.800 0" stroke="#4a7be0" strokeWidth="1.300" fill="none" strokeLinecap="round" />
        <path d="M24 10V6.600M24 6.600l-3 -2M24 6.600l3-2" stroke="#6aa8ff" strokeWidth="1.100" strokeLinecap="round" fill="none" />
        <circle cx="21" cy="4.600" r="1.100" fill="#5ef2c3" />
        <circle cx="27" cy="4.600" r="1.100" fill="#5ef2c3" />
        <circle cx="24" cy="6.600" r="1.300" fill="#ff7bd1" />
        <path d="M10 34h4l2 2M38 34h-4l-2 2" stroke="#7bd8ff" strokeWidth="1" fill="none" strokeLinecap="round" opacity=".8" />
      </g>
    ),
  },
  {
    // Penguin: round and cheerful, orange beak, red scarf
    name: "Penguin",
    a: "#d8f1ff",
    b: "#56b4e9",
    art: (
      <g>
        <path d="M6 49c0-7 7-11 18-11s18 4 18 11z" fill="#22304a" />
        <path d="M24 38c-6 0-10 3-10 11h20c0-8-4-11-10-11z" fill="#fff" />
        <path d="M9.200 26C9.200 14 15.400 8 24 8s14.800 6 14.800 18c0 10-6 15-14.800 15S9.200 36 9.200 26z" fill="#22304a" />
        <path d="M24 12c-4 0-7 2.600-8.600 6.400 1.400 4.200 5 3.400 8.600 5.600 3.600-2.200 7.200-1.400 8.600-5.600C31 14.600 28 12 24 12z" fill="#2c3d5e" opacity=".0" />
        <path d="M24 17c-3.600-3.800-9.400-2.200-9.400 4.400 0 8 3.600 15 9.400 15s9.400-7 9.400-15C33.400 14.800 27.600 13.200 24 17z" fill="#fff" />
        <ellipse cx="19" cy="21" rx="3.400" ry="3.800" fill="#fff" stroke="#22304a" strokeWidth=".6" />
        <ellipse cx="29" cy="21" rx="3.400" ry="3.800" fill="#fff" stroke="#22304a" strokeWidth=".6" />
        <circle cx="19.600" cy="21.400" r="2" fill="#22304a" />
        <circle cx="28.400" cy="21.400" r="2" fill="#22304a" />
        <circle cx="20.200" cy="20.600" r=".8" fill="#fff" />
        <circle cx="29" cy="20.600" r=".8" fill="#fff" />
        <path d="M24 24.600l-4 2.600c1.200 2.800 6.800 2.800 8 0z" fill="#ffa42b" />
        <path d="M24 24.600l-4 2.600c1.200 1.400 6.800 1.400 8 0z" fill="#ff8a1f" opacity=".6" />
        <ellipse cx="15.200" cy="25.600" rx="1.800" ry="1.200" fill="#ff8aa0" opacity=".6" />
        <ellipse cx="32.800" cy="25.600" rx="1.800" ry="1.200" fill="#ff8aa0" opacity=".6" />
        <path d="M13.200 36c4 2.600 17.600 2.600 21.600 0l.8 3.400c-4.600 3-18.600 3-23.200 0z" fill="#e63946" />
        <path d="M30 38.400l1.800 6.400 3.600-1-1.600-5.600z" fill="#c92c3a" />
        <path d="M6.400 36c2-3.600 4.400-1.800 3.600 4.800-.4 3-2.800 4-4 .8z" fill="#22304a" />
        <path d="M41.600 36c-2-3.600-4.400-1.800-3.600 4.800.4 3 2.800 4 4 .8z" fill="#22304a" />
        <path d="M18 8.600q1.200-2.400 3-1.600M30 8.600q-1.200-2.400-3-1.600" stroke="#22304a" strokeWidth="1.600" fill="none" strokeLinecap="round" />
      </g>
    ),
  },
];

export const AVATAR_NAMES = GLYPHS.map((g) => g.name);

/** Built-in SVG avatar (number) or an image URL (imported comments). Always round. */
export default function Avatar({ value, size = 48 }: { value: number | string; size?: number }) {
  const id = useId();
  if (typeof value === "string") {
    // eslint-disable-next-line @next/next/no-img-element
    return <img className="gp-avatar" src={value} width={size} height={size} alt="" loading="lazy" />;
  }
  const g = GLYPHS[value] ?? GLYPHS[0];
  return (
    <svg className="gp-avatar" width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      <defs>
        <clipPath id={`${id}c`}>
          <circle cx="24" cy="24" r="24" />
        </clipPath>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g.a} />
          <stop offset="1" stopColor={g.b} />
        </linearGradient>
      </defs>
      <circle cx="24" cy="24" r="24" fill={`url(#${id})`} />
      <g clipPath={`url(#${id}c)`}>{g.art}</g>
      <circle cx="24" cy="24" r="23.2" fill="none" stroke="#fff" strokeOpacity=".28" strokeWidth="1.2" />
    </svg>
  );
}
