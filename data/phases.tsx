import type { CSSProperties } from "react";
import type { ReactNode } from "react";

export interface Phase {
  num: string;
  name: string;
  note?: string;
  label: string;
  title: string;
  paragraphs: string[];
  upcoming?: boolean;
  icon: ReactNode;
  extra: ReactNode;
}

export const glassDefs: ReactNode = (
  <defs>
    <linearGradient id="work-glass-fill" x1="0" x2="1" y1="0" y2="1">
      <stop stopColor="#dfcff5" stopOpacity=".11"></stop>
      <stop offset=".46" stopColor="#ac95c7" stopOpacity=".055"></stop>
      <stop offset="1" stopColor="#9a85b7" stopOpacity=".025"></stop>
    </linearGradient>
    <linearGradient id="work-glass-edge" x1="0" x2=".8" y1="0" y2="1">
      <stop stopColor="#e2cff6" stopOpacity=".4"></stop>
      <stop offset=".45" stopColor="#d7c3eb" stopOpacity=".16"></stop>
      <stop offset="1" stopColor="#c3acd9" stopOpacity=".1"></stop>
    </linearGradient>
  </defs>
);

export const phases: Phase[] = [
  {
    num: "01",
    name: "Learn & train",
    label: "Start with your committee",
    title: "Grow in your track",
    paragraphs: [
      "Join a track and train with your committee. Learn the skills you need, then grow alongside people working toward the same goal.",
      "Game design, development, art and audio. Media, HR, PR and more. There is a place for people who make games and people who help the community grow.",
    ],
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: (
      <>
        <div aria-hidden="true" className="phase-diagram">
          <span className="diagram-core">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              viewBox="0 0 24 24"
            >
              <path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"></path>
              <path d="M22 10v6"></path>
              <path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"></path>
            </svg>
          </span>
          <span className="diagram-node n1">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              viewBox="0 0 24 24"
            >
              <path d="m18 16 4-4-4-4"></path>
              <path d="m6 8-4 4 4 4"></path>
              <path d="m14.5 4-5 16"></path>
            </svg>
          </span>
          <span className="diagram-node n2">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              viewBox="0 0 24 24"
            >
              <path d="m11 10 3 3"></path>
              <path d="M6.5 21A3.5 3.5 0 1 0 3 17.5a2.62 2.62 0 0 1-.708 1.792A1 1 0 0 0 3 21z"></path>
              <path d="M9.969 17.031 21.378 5.624a1 1 0 0 0-3.002-3.002L6.967 14.031"></path>
            </svg>
          </span>
          <span className="diagram-node n3">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              viewBox="0 0 24 24"
            >
              <path d="M2 10v3"></path>
              <path d="M6 6v11"></path>
              <path d="M10 3v18"></path>
              <path d="M14 8v7"></path>
              <path d="M18 5v13"></path>
              <path d="M22 10v3"></path>
            </svg>
          </span>
          <span className="diagram-node n4">
            <svg
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.4"
              viewBox="0 0 24 24"
            >
              <path d="M18 21a8 8 0 0 0-16 0"></path>
              <circle cx="10" cy="8" r="5"></circle>
              <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"></path>
            </svg>
          </span>
          <i className="diagram-dot"></i>
          <i className="diagram-dot d2"></i>
        </div>
      </>
    ),
  },
  {
    num: "02",
    name: "Jams & competitions",
    label: "Put the training into practice",
    title: "Make it real, together",
    paragraphs: [
      "Take what you have learned into game jams and competitions. Work across tracks, tackle a shared challenge and turn your training into a game.",
      "Different skills come together in one team, from the first idea to the finished jam entry.",
    ],
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: (
      <>
        <div className="jam-diagram">
          <div aria-hidden="true" className="phase-diagram">
            <span className="diagram-core">
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
                viewBox="0 0 24 24"
              >
                <line x1="6" x2="10" y1="11" y2="11"></line>
                <line x1="8" x2="8" y1="9" y2="13"></line>
                <line x1="15" x2="15.01" y1="12" y2="12"></line>
                <line x1="18" x2="18.01" y1="10" y2="10"></line>
                <path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"></path>
              </svg>
            </span>
            <span className="diagram-node n1">
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
                viewBox="0 0 24 24"
              >
                <path d="M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z"></path>
              </svg>
            </span>
            <span className="diagram-node n2">
              <svg
                aria-hidden="true"
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.4"
                viewBox="0 0 24 24"
              >
                <path d="M18 21a8 8 0 0 0-16 0"></path>
                <circle cx="10" cy="8" r="5"></circle>
                <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"></path>
              </svg>
            </span>
            <i className="diagram-dot"></i>
            <i className="diagram-dot d2"></i>
          </div>
          <div className="jam-art">
            <img
              alt="Brackeys Game Jam 2026.2"
              src="/images/brackeys-game-jam-2026-2.webp"
            />
            <img
              alt="GMTK Game Jam 2025"
              src="/images/gmtk-game-jam-2025.webp"
            />
          </div>
        </div>
      </>
    ),
  },
  {
    num: "03",
    name: "Our own games",
    note: "New in Season 3",
    label: "Season 3 \u00b7 Upcoming",
    title: "Build beyond the jam",
    paragraphs: [
      "Our next step is making original Orpita games outside competitions. Take what we have learned and build a product of our own, beyond a jam deadline.",
      "This phase joins the season cycle for the first time in Season 3.",
    ],
    upcoming: true,
    icon: (
      <svg aria-hidden="true" className="tab-icon" viewBox="0 0 20 20">
        <path d="m7 5 5 5-5 5"></path>
      </svg>
    ),
    extra: (
      <>
        <svg
          aria-hidden="true"
          className="phase-art"
          fill="none"
          viewBox="0 0 580 137"
        >
          <ellipse
            cx="290"
            cy="77"
            rx="98"
            ry="56"
            stroke="#ab87d0"
            strokeOpacity=".18"
            transform="rotate(-17 290 77)"
          ></ellipse>
          <path
            d="m285 14 5-7 5 7m-5-7v13"
            stroke="#c1a2df"
            strokeLinecap="round"
            strokeOpacity=".55"
          ></path>
          <ellipse
            cx="290"
            cy="77"
            rx="215"
            ry="40"
            stroke="#a384ca"
            strokeDasharray="4 6"
            strokeOpacity=".25"
          ></ellipse>
          <ellipse
            cx="290"
            cy="77"
            rx="140"
            ry="25"
            stroke="#b18cd9"
            strokeOpacity=".2"
          ></ellipse>
          <path
            d="m250 47 40-22 40 22v46l-40 22-40-22V47Z"
            fill="#5d3c8224"
            stroke="#b79ad8"
            strokeOpacity=".7"
            strokeWidth="1.3"
          ></path>
          <path
            d="m250 47 40 23 40-23m-40 23v45"
            stroke="#b79ad8"
            strokeOpacity=".7"
            strokeWidth="1.3"
          ></path>
          <circle cx="78" cy="76" fill="#baa0d9" r="4"></circle>
          <circle cx="451" cy="50" fill="#a98acb" r="3"></circle>
          <path
            d="M182 29v12m-6-6h12m203 56v10m-5-5h10"
            stroke="#c2a6e0"
            strokeLinecap="round"
            strokeOpacity=".6"
          ></path>
        </svg>
      </>
    ),
  },
];
