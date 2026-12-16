import { useMemo } from 'react'

// Background of the Services slide: a quiet city map (streets, blocks with
// building footprints, parks, a river and a bay). It is only a backdrop: the
// road that writes "service view map", the landmarks and the service locations sit on top.
// Drawn in a 1600 x 900 box that covers the slide (cropped, never stretched).

const W = 1600
const H = 900
// The street grid, in a frame turned a few degrees so the map does not look
// like graph paper. Every third or fourth street is a wider one.
const ROWS = [-170, -60, 60, 165, 250, 345, 455, 540, 640, 735, 850, 960, 1070]
const COLS = [-270, -150, -30, 95, 215, 330, 470, 585, 700, 830, 950, 1065, 1190, 1310, 1425, 1545, 1670, 1790, 1900]
const WIDE_ROWS = [165, 455, 735]
const WIDE_COLS = [215, 700, 1190, 1670]
// Parks: whole blocks (or two side by side) turned green, inset from the streets.
const PARKS = [
  [101, 351, 224, 183], [706, 66, 118, 93], [1196, 461, 224, 173], [476, 741, 218, 103], [1431, 171, 108, 168], [-24, 66, 113, 93],
]

// A fixed pseudo-random sequence, so the map is the same on every visit.
function seeded(seed) {
  let a = seed
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Building footprints: a few small blocks of colour inside some of the grid's blocks.
function footprints() {
  const rnd = seeded(31)
  const out = []
  const inPark = (x, y) => PARKS.some(([px, py, pw, ph]) => x >= px - 8 && x <= px + pw && y >= py - 8 && y <= py + ph)
  for (let r = 0; r < ROWS.length - 1; r++) {
    for (let c = 0; c < COLS.length - 1; c++) {
      const x0 = COLS[c] + 9, x1 = COLS[c + 1] - 9, y0 = ROWS[r] + 9, y1 = ROWS[r + 1] - 9
      if (inPark(x0, y0) || rnd() < 0.42) continue
      const split = rnd()
      if (split < 0.4) {
        out.push([x0, y0, x1 - x0, y1 - y0])
      } else if (split < 0.75) {
        const mid = x0 + (x1 - x0) * (0.35 + rnd() * 0.3)
        out.push([x0, y0, mid - x0 - 4, y1 - y0], [mid + 4, y0 + (rnd() < 0.5 ? 0 : 14), x1 - mid - 4, y1 - y0 - 14])
      } else {
        const mid = y0 + (y1 - y0) * (0.4 + rnd() * 0.2)
        out.push([x0, y0, x1 - x0, mid - y0 - 4], [x0 + (rnd() < 0.5 ? 0 : 18), mid + 4, x1 - x0 - 18, y1 - mid - 4])
      }
    }
  }
  return out.filter(([, , w, h]) => w > 14 && h > 12)
}

export default function MapBackdrop() {
  const blocks = useMemo(footprints, [])
  return (
    <svg className="mapbg" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        {/* a calm patch under the slide's heading, so the words stay easy to read */}
        <radialGradient id="mapbg-calm" cx="50%" cy="50%" r="50%">
          <stop offset="0" className="mapbg-calm" stopOpacity="0.96" />
          <stop offset="0.6" className="mapbg-calm" stopOpacity="0.8" />
          <stop offset="1" className="mapbg-calm" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect className="mapbg-land" x="0" y="0" width={W} height={H} />
      <g transform={`rotate(-7 ${W / 2} ${H / 2})`}>
        {blocks.map(([x, y, w, h], i) => <rect key={i} className="mapbg-block" x={x} y={y} width={w} height={h} rx="3" />)}
        {ROWS.map((y) => <line key={`r${y}`} className={`mapbg-street${WIDE_ROWS.includes(y) ? ' mapbg-street--wide' : ''}`} x1="-400" y1={y} x2="2000" y2={y} />)}
        {COLS.map((x) => <line key={`c${x}`} className={`mapbg-street${WIDE_COLS.includes(x) ? ' mapbg-street--wide' : ''}`} x1={x} y1="-400" x2={x} y2="1300" />)}
        {PARKS.map(([x, y, w, h]) => <rect key={`p${x}`} className="mapbg-park" x={x} y={y} width={w} height={h} rx="16" />)}
      </g>
      {/* two avenues that ignore the grid */}
      <path className="mapbg-street mapbg-street--wide" d="M -100 300 C 250 220 520 400 800 350 S 1350 210 1700 300" />
      <path className="mapbg-street" d="M 990 -50 C 1040 200 1150 420 1130 640 S 1240 860 1300 960" />
      {/* water: a river across the bottom left corner, a bay in the top right */}
      <path className="mapbg-water" d="M -30 505 C 70 520 150 585 190 670 C 225 745 290 800 322 930 L 205 930 C 190 830 135 790 98 722 C 60 652 20 622 -30 612 Z" />
      <path className="mapbg-water" d="M 1300 -30 C 1310 55 1385 92 1462 80 C 1540 68 1578 128 1640 150 L 1640 -30 Z" />
      <path className="mapbg-shore" d="M -30 505 C 70 520 150 585 190 670 C 225 745 290 800 322 930 M 1300 -30 C 1310 55 1385 92 1462 80 C 1540 68 1578 128 1640 150" />
      <ellipse cx={W / 2} cy="742" rx="430" ry="150" fill="url(#mapbg-calm)" />
    </svg>
  )
}
