/**
 * The hero's signature moment: a four-pane window that starts grimy and is
 * wiped clear once, left to right, as the page loads.
 */
export default function WindowHero() {
  return (
    <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-sm border-[10px] border-white bg-white shadow-[0_30px_60px_-30px_rgba(15,42,51,0.45)]">
      {/* The view: sky and a skyline */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#7fb6cc] via-sky to-[#dcecf0]">
        <svg
          viewBox="0 0 400 500"
          preserveAspectRatio="xMidYMax slice"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          <circle cx="300" cy="120" r="34" fill="#fff6d6" opacity="0.9" />
          <g fill="#4f8fa8" opacity="0.55">
            <rect x="10" y="330" width="46" height="170" />
            <rect x="62" y="290" width="38" height="210" />
            <rect x="106" y="350" width="54" height="150" />
            <rect x="170" y="250" width="30" height="250" />
            <rect x="206" y="310" width="60" height="190" />
            <rect x="274" y="270" width="42" height="230" />
            <rect x="322" y="340" width="70" height="160" />
          </g>
          <g fill="#0f2a33" opacity="0.75">
            <rect x="0" y="420" width="70" height="80" />
            <rect x="76" y="395" width="52" height="105" />
            <rect x="134" y="430" width="90" height="70" />
            <rect x="230" y="405" width="48" height="95" />
            <rect x="284" y="440" width="116" height="60" />
          </g>
        </svg>
      </div>

      {/* Grime layer, wiped away on load */}
      <div
        className="fog absolute inset-0"
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(120,110,90,.35), transparent 30%), radial-gradient(circle at 70% 65%, rgba(120,110,90,.4), transparent 35%), radial-gradient(circle at 45% 85%, rgba(90,85,70,.35), transparent 25%), rgba(200,200,190,.72)",
          backdropFilter: "blur(6px)",
        }}
        aria-hidden="true"
      />
      {/* Squeegee blade */}
      <div className="blade absolute inset-y-0 w-2 -translate-x-1/2 bg-ink/80" aria-hidden="true" />

      {/* Mullions */}
      <div className="absolute inset-y-0 left-1/2 w-[10px] -translate-x-1/2 bg-white" aria-hidden="true" />
      <div className="absolute inset-x-0 top-1/2 h-[10px] -translate-y-1/2 bg-white" aria-hidden="true" />
    </div>
  );
}
