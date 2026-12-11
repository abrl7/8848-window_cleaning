/**
 * The hero's signature moment: a four-pane window that starts grimy and is
 * wiped clear once, left to right, as the page loads. Through the glass: an
 * early-morning city in the brand's navy and gold.
 */
export default function WindowHero() {
  return (
    <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-[1.75rem] border-[12px] border-white bg-white shadow-[0_40px_80px_-40px_rgba(22,34,51,0.55)]">
      {/* The view: dawn sky and a skyline */}
      <div className="absolute inset-0 bg-gradient-to-b from-ink via-[#3c4e6c] to-[#e9c99a]">
        <svg
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle cx="292" cy="345" r="46" fill="#f3d9ad" opacity="0.95" />
          <g fill="#24344f" opacity="0.75">
            <rect x="10" y="330" width="46" height="170" />
            <rect x="62" y="290" width="38" height="210" />
            <rect x="106" y="350" width="54" height="150" />
            <rect x="170" y="230" width="30" height="270" />
            <rect x="182" y="200" width="6" height="30" />
            <rect x="206" y="310" width="60" height="190" />
            <rect x="322" y="340" width="70" height="160" />
          </g>
          <g fill="#162233">
            <rect x="0" y="420" width="70" height="80" />
            <rect x="76" y="395" width="52" height="105" />
            <rect x="134" y="430" width="90" height="70" />
            <rect x="230" y="405" width="48" height="95" />
            <rect x="284" y="440" width="116" height="60" />
          </g>
          {/* A few lit windows */}
          <g fill="#e0c296">
            <rect x="86" y="410" width="6" height="8" />
            <rect x="104" y="428" width="6" height="8" />
            <rect x="244" y="420" width="6" height="8" />
            <rect x="150" y="445" width="6" height="8" />
            <rect x="300" y="455" width="6" height="8" />
          </g>
        </svg>
      </div>

      {/* Grime layer, wiped away on load */}
      <div
        className="fog absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(120,110,90,.35), transparent 30%), radial-gradient(circle at 70% 65%, rgba(120,110,90,.4), transparent 35%), radial-gradient(circle at 45% 85%, rgba(90,85,70,.35), transparent 25%), rgba(205,200,188,.74)",
          backdropFilter: "blur(6px)",
        }}
        aria-hidden="true"
      />
      {/* Squeegee blade */}
      <div className="blade absolute inset-y-0 w-2 -translate-x-1/2 rounded-full bg-gold" aria-hidden="true" />

      {/* Mullions */}
      <div className="absolute inset-y-0 left-1/2 w-[12px] -translate-x-1/2 bg-white" aria-hidden="true" />
      <div className="absolute inset-x-0 top-1/2 h-[12px] -translate-y-1/2 bg-white" aria-hidden="true" />
    </div>
  );
}
