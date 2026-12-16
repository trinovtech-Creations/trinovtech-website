// The landmark building that stands for a service area on the Services slide's
// road map: a workshop for Product Engineering, a chip tower with an antenna
// for IoT & Embedded, an office tower with a code sign for Software, a data
// centre under a cloud for Cloud & DevOps, and a domed lab for AI & Data.
// Each is drawn in a 96 x 96 box, standing on the ground at y = 88, in the
// area's colour (the CSS classes lm-1 main, lm-2 dark, lm-3 light, lm-w
// window, lm-l line, lm-o outline, lm-g ground shadow).

const ART = {
  prod: (
    <>
      <ellipse className="lm-g" cx="47" cy="89" rx="40" ry="5" />
      <rect className="lm-2" x="68" y="26" width="11" height="62" rx="1.5" />
      <circle className="lm-3" cx="74" cy="17" r="5" />
      <circle className="lm-3" cx="82" cy="8.5" r="3.5" opacity="0.7" />
      <path className="lm-2" d="M12 52 L12 37 L30 52 L30 37 L48 52 L48 37 L66 52 L70 52 L70 88 L12 88 Z" />
      <rect className="lm-1" x="12" y="52" width="58" height="36" />
      <rect className="lm-w" x="18" y="59" width="10" height="9" rx="1" />
      <rect className="lm-w" x="33" y="59" width="10" height="9" rx="1" />
      <rect className="lm-w" x="48" y="59" width="10" height="9" rx="1" />
      <rect className="lm-3" x="33" y="74" width="16" height="14" rx="1" />
      <rect className="lm-2" x="12" y="85" width="58" height="3" />
    </>
  ),
  iot: (
    <>
      <ellipse className="lm-g" cx="48" cy="89" rx="34" ry="5" />
      <path className="lm-l" d="M40 13 a11 11 0 0 0 0 17 M33 8 a18 18 0 0 0 0 27 M56 13 a11 11 0 0 1 0 17 M63 8 a18 18 0 0 1 0 27" />
      <path className="lm-l" d="M48 26 V44" />
      <circle className="lm-1" cx="48" cy="21.5" r="4.5" />
      <rect className="lm-2" x="19" y="52" width="9" height="5" rx="1.5" />
      <rect className="lm-2" x="19" y="64" width="9" height="5" rx="1.5" />
      <rect className="lm-2" x="19" y="76" width="9" height="5" rx="1.5" />
      <rect className="lm-2" x="68" y="52" width="9" height="5" rx="1.5" />
      <rect className="lm-2" x="68" y="64" width="9" height="5" rx="1.5" />
      <rect className="lm-2" x="68" y="76" width="9" height="5" rx="1.5" />
      <rect className="lm-1" x="26" y="44" width="44" height="44" rx="5" />
      <rect className="lm-3" x="35" y="53" width="26" height="26" rx="3" />
      <rect className="lm-w" x="42" y="60" width="12" height="12" rx="2" />
    </>
  ),
  sw: (
    <>
      <ellipse className="lm-g" cx="51" cy="89" rx="34" ry="5" />
      <path className="lm-2" d="M66 16 L78 25 L78 88 L66 88 Z" />
      <rect className="lm-1" x="24" y="16" width="42" height="72" rx="2" />
      <rect className="lm-w" x="30" y="23" width="30" height="18" rx="2" />
      <path className="lm-l" d="M41 27 L36 32 L41 37 M49 27 L54 32 L49 37" />
      {[48, 58, 68].map((y) => [30, 41, 52].map((x) => <rect key={`${x}-${y}`} className="lm-3" x={x} y={y} width="8" height="6" rx="1" />))}
      <rect className="lm-w" x="40" y="78" width="10" height="10" rx="1" />
    </>
  ),
  cloud: (
    <>
      <ellipse className="lm-g" cx="48" cy="89" rx="40" ry="5" />
      <path className="lm-w lm-o" d="M28 38 C20 38 16 31 19 25 C21 20 27 18 31 20 C33 12 43 8 50 12 C56 8 66 11 67 19 C75 19 79 27 75 33 C73 37 69 38 66 38 Z" />
      <path className="lm-l" d="M36 43 V52 M48 43 V52 M60 43 V52" strokeDasharray="1 4.5" />
      <rect className="lm-1" x="12" y="54" width="72" height="34" rx="3" />
      {[18, 40, 62].map((x) => (
        <g key={x}>
          <rect className="lm-2" x={x} y="60" width="16" height="23" rx="2" />
          <circle className="lm-w" cx={x + 4} cy="65.5" r="1.7" />
          <rect className="lm-3" x={x + 3} y="70" width="10" height="2" rx="1" />
          <rect className="lm-3" x={x + 3} y="75" width="10" height="2" rx="1" />
        </g>
      ))}
    </>
  ),
  ai: (
    <>
      <ellipse className="lm-g" cx="48" cy="89" rx="38" ry="5" />
      <path className="lm-1" d="M48 3 L51.2 12.8 L61 16 L51.2 19.2 L48 29 L44.8 19.2 L35 16 L44.8 12.8 Z" />
      <path className="lm-3" d="M72 22 l1.8 5.2 l5.2 1.8 l-5.2 1.8 l-1.8 5.2 l-1.8 -5.2 l-5.2 -1.8 l5.2 -1.8 Z" />
      <path className="lm-3" d="M20 62 A28 28 0 0 1 76 62 Z" />
      <rect className="lm-1" x="44" y="34.5" width="8" height="28" rx="3" />
      <rect className="lm-1" x="16" y="62" width="64" height="26" rx="2" />
      <rect className="lm-2" x="14" y="60" width="68" height="5" rx="2" />
      <rect className="lm-w" x="23" y="70" width="9" height="9" rx="1.5" />
      <rect className="lm-w" x="64" y="70" width="9" height="9" rx="1.5" />
      <rect className="lm-w" x="42" y="72" width="12" height="16" rx="1.5" />
    </>
  ),
}

export default function Landmark({ kind }) {
  return (
    <svg className="lm" viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      {ART[kind]}
    </svg>
  )
}
