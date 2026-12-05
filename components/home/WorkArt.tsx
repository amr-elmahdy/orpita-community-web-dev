/** The one illustration shown under every work-tab panel: plain SVG, no script, no canvas. */
export default function WorkArt() {
  return (
    <div aria-hidden="true" className="phase-art">
      <svg
        aria-hidden="true"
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
    </div>
  );
}
