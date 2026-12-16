import { useMemo } from 'react'

// The ground the holograms of the page road stand on (RoadSlide.jsx, used for
// the Services map): a city map drawn in light. Once the slide lies flat, the
// map goes on ahead of it as a hologram, and we walk over it.
//
// What is on it:
//   streets and blocks   a city's street grid, turned a little as on the
//                        Services map, with building blocks, parks and rivers
//   districts            one for each group of holograms (an area of
//                        services), in the group's colour, with its name
//                        written on the ground where we enter it
//   the route            one road through all the districts, in the style of
//                        the road on the Services map (two edge lines and a
//                        dashed centre line), swinging gently from side to side
//   locations            one for each hologram: a stop on the route and a
//                        side street from it to the place the hologram stands on
//   lights               small lights running up the route, the way we walk
//
// One drawing, stretched over the ground: a unit across is a hundredth of a
// hologram's width (--hw in the CSS, so the locations are at 100 left and
// right of the middle), a unit along the road is a hundredth of the screen's
// height (the same as the holograms' --d). The city is laid out in px for a
// 1440 x 900 screen and then put into these units, so on other screens its
// blocks are a little wider or narrower.

const UX = 4.32 // px in a unit across, on a 1440 x 900 screen
const UY = 9 // and along the road
const WIDE = 960 // the map's width in units: 9.6 hologram widths (the CSS gives it this width), enough to fill the screen as far as we see
const TURN = (7 * Math.PI) / 180 // the street grid's turn
const GATE = 6.5 // a district starts this far before its first location
const END = 15 // and the last district ends this far after its last location
const SWAY = 12 // how far the route swings to either side of the middle
const SPOT = 100 // where the locations are, left and right of the middle
const REACH = 79 // a side street stops at the edge of the hologram's pad of light
const LIGHTS = [0, 1, 2, 3, 4, 5, 6, 7] // the lights running up the route
const LIGHTS_S = 22 // seconds a light takes from one end of the route to the other

const r1 = (n) => Math.round(n * 10) / 10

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

// The city: streets, blocks and parks, sorted by the district they lie in
// (zone 0 is the ground before the first district, the last zone the ground
// after the last one). `gates`: where each district starts, and where the last
// one ends. `long`: the map's length. Both in units along the road.
function city(long, gates) {
  const rnd = seeded(47)
  const cos = Math.cos(TURN), sin = Math.sin(TURN)
  const halfW = (WIDE / 2) * UX, len = long * UY
  // The grid is laid out in a frame turned by TURN: u along the cross streets, v along the avenues.
  const x = (u, v) => u * cos - v * sin
  const y = (u, v) => u * sin + v * cos
  const at = (u, v) => `${r1(x(u, v) / UX)} ${r1(long - y(u, v) / UY)}` // a point of that frame, on the drawing
  const onMap = (u, v) => Math.abs(x(u, v)) < halfW + 140 && y(u, v) > -140 && y(u, v) < len + 140
  const uMin = -halfW * cos - 160, uMax = halfW * cos + len * sin + 160
  const vMin = -halfW * sin - 160, vMax = halfW * sin + len * cos + 160
  // a district's border is a cross street of its own
  const gateV = gates.map((d) => d * UY * cos)
  const zoneOf = (v) => { let z = 0; while (z < gateV.length && v >= gateV[z]) z++; return z }
  const zones = gateV.length + 1
  const out = { streets: [], wide: [], blocks: [], parks: [], borders: [] }
  for (let z = 0; z < zones; z++) { out.streets.push([]); out.wide.push([]); out.blocks.push([]) }

  const rows = []
  for (let v = vMin, n = 0; v < vMax; n++) {
    if (gateV.every((g) => Math.abs(v - g) > 72)) rows.push({ v, wide: n % 4 === 2 })
    v += 118 + rnd() * 74
  }
  gateV.forEach((v) => rows.push({ v, gate: true }))
  rows.sort((a, b) => a.v - b.v)
  const cols = []
  for (let u = uMin, n = 0; u < uMax; n++) { cols.push({ u, wide: n % 4 === 1 }); u += 124 + rnd() * 80 }

  for (const r of rows) {
    if (r.gate) out.borders.push(`M ${at(uMin, r.v)} L ${at(uMax, r.v)}`)
    else out[r.wide ? 'wide' : 'streets'][zoneOf(r.v)].push(`M ${at(uMin, r.v)} L ${at(uMax, r.v)}`)
  }
  // an avenue runs through all the districts: one stretch for each
  const cuts = [vMin, ...gateV, vMax]
  for (const c of cols) for (let z = 0; z < zones; z++) out[c.wide ? 'wide' : 'streets'][z].push(`M ${at(c.u, cuts[z])} L ${at(c.u, cuts[z + 1])}`)

  // what stands between the streets: a park, one or two buildings, or nothing
  const box = (u0, v0, u1, v1) => `M ${at(u0, v0)} L ${at(u1, v0)} L ${at(u1, v1)} L ${at(u0, v1)} Z`
  for (let i = 0; i < rows.length - 1; i++) {
    const v0 = rows[i].v + 9, v1 = rows[i + 1].v - 9
    const to = out.blocks[zoneOf((v0 + v1) / 2)]
    for (let j = 0; j < cols.length - 1; j++) {
      const u0 = cols[j].u + 9, u1 = cols[j + 1].u - 9
      const pick = rnd(), split = rnd(), a = rnd(), b = rnd()
      if (v1 - v0 < 30 || !onMap((u0 + u1) / 2, (v0 + v1) / 2)) continue
      if (pick < 0.06) out.parks.push(box(u0 + 4, v0 + 4, u1 - 4, v1 - 4))
      else if (pick < 0.42) continue
      else if (split < 0.4) to.push(box(u0, v0, u1, v1))
      else if (split < 0.75) {
        const mid = u0 + (u1 - u0) * (0.35 + a * 0.3)
        to.push(box(u0, v0, mid - 4, v1), box(mid + 4, v0 + (b < 0.5 ? 0 : 14), u1, v1))
      } else {
        const mid = v0 + (v1 - v0) * (0.4 + a * 0.2)
        to.push(box(u0, v0, u1, mid - 4), box(u0 + (b < 0.5 ? 0 : 18), mid + 4, u1, v1))
      }
    }
  }
  // each district's ground: the strip between its border and the next one
  const strips = gateV.slice(0, -1).map((v, k) => box(uMin, v, uMax, gateV[k + 1]))
  return {
    streets: out.streets.map((s) => s.join(' ')), wide: out.wide.map((s) => s.join(' ')), blocks: out.blocks.map((s) => s.join(' ')),
    parks: out.parks.join(' '), borders: out.borders, strips,
  }
}

// A river across the map, meeting the route at `d`: it runs a little upstream
// to the right, with slow bends.
function river(long, d) {
  const halfW = (WIDE / 2) * UX
  const pts = []
  for (let x = -halfW - 120; x <= halfW + 120; x += 90) {
    const y = d * UY + x * 0.15 + 34 * Math.sin(x / 290 + d) + 16 * Math.sin(x / 97)
    pts.push(`${r1(x / UX)} ${r1(long - y / UY)}`)
  }
  return `M ${pts.join(' L ')}`
}

// posts: the holograms ({ d, right, tone, first, area }), in the order of the
// road. long: the map's length, in hundredths of the screen's height.
export default function HoloFloor({ posts, long }) {
  const sig = posts.map((p) => `${p.d}${p.right ? 'r' : 'l'}${p.first ? p.tone : ''}`).join(' ')
  const map = useMemo(() => {
    // the districts: each from a little before its first location to the next one's start
    const firsts = posts.filter((p, k) => !k || p.first)
    const gates = [...firsts.map((p) => p.d - GATE), posts[posts.length - 1].d + END]
    const areas = firsts.map((p, k) => ({ tone: p.tone, from: gates[k], to: gates[k + 1], area: p.area, count: posts.filter((q) => q.d >= gates[k] && q.d < gates[k + 1]).length }))
    // where the route runs across the map: it swings to one side through one district and to the other through the next
    const sway = (d) => {
      const k = areas.findIndex((a) => d >= a.from && d <= a.to)
      return k < 0 ? 0 : (k % 2 ? 1 : -1) * SWAY * Math.sin((Math.PI * (d - areas[k].from)) / (areas[k].to - areas[k].from))
    }
    const stretch = (from, to) => {
      const pts = []
      for (let k = 0, n = Math.max(1, Math.ceil((to - from) / 2)); k <= n; k++) { const d = from + ((to - from) * k) / n; pts.push(`${r1(sway(d))} ${r1(long - d)}`) }
      return `M ${pts.join(' L ')}`
    }
    // the route, a stretch for each zone (so that each can have its district's colour)
    const route = [{ tone: '', d: stretch(40, gates[0]) }, ...areas.map((a) => ({ tone: a.tone, d: stretch(a.from, a.to) })), { tone: '', d: stretch(gates[gates.length - 1], long) }]
    const stops = posts.map((p) => {
      const x = sway(p.d), side = p.right ? 1 : -1, yy = r1(long - p.d)
      return { key: p.key, tone: p.tone, at: `M ${r1(x)} ${yy} l 0.01 0`, spur: `M ${r1(x + side * 4)} ${yy} L ${side * REACH} ${yy}`, spot: `M ${side * SPOT} ${yy} l 0.01 0` }
    })
    // rivers: where a district with an even number of locations ends (its last hologram then stands clear of the water)
    const rivers = areas.flatMap((a, k) => (k % 3 === 0 && k < areas.length - 1 && a.count % 2 === 0 ? [river(long, a.to - 10)] : []))
    return { areas, route, stops, rivers, whole: stretch(40, long), zones: ['', ...areas.map((a) => a.tone), ''], ...city(long, gates) }
  }, [sig, long]) // sig: the posts, as text (the list itself is made anew at every drawing of the slide)

  return (
    <>
      <svg className="hm" viewBox={`${-WIDE / 2} 0 ${WIDE} ${long}`} preserveAspectRatio="none">
        {map.strips.map((d, k) => <path key={k} className={`hm-strip ${map.areas[k].tone}`} d={d} />)}
        {map.zones.map((tone, z) => (
          <g key={z} className={tone}>
            <path className="hm-block" d={map.blocks[z]} />
            <path className="hm-street" d={map.streets[z]} />
            <path className="hm-street hm-street--wide" d={map.wide[z]} />
          </g>
        ))}
        <path className="hm-park" d={map.parks} />
        {map.rivers.map((d, k) => (
          <g key={k}>
            <path className="hm-river hm-river--bank" d={d} />
            <path className="hm-river hm-river--bed" d={d} />
            <path className="hm-river hm-river--water" d={d} />
            <path className="hm-river hm-river--flow" d={d} />
          </g>
        ))}
        {/* the districts' borders, each in the colour of the district it opens */}
        {map.borders.map((d, k) => <path key={k} className={`hm-border ${map.areas[k]?.tone || ''}`} d={d} />)}
        {/* the side streets to the locations, under the route */}
        {map.stops.map((s) => (
          <g key={s.key} className={s.tone}>
            <path className="hm-spur" d={s.spur} />
            <path className="hm-dot hm-dot--spot" d={s.spot} />
            <path className="hm-dot hm-dot--spot-in" d={s.spot} />
          </g>
        ))}
        {map.route.map((r, k) => (
          <g key={k} className={r.tone}>
            <path className="hm-road hm-road--glow" d={r.d} />
            <path className="hm-road hm-road--edge" d={r.d} />
            <path className="hm-road hm-road--bed" d={r.d} />
            <path className="hm-road hm-road--lane" d={r.d} />
            <path className="hm-road hm-road--line" d={r.d} />
          </g>
        ))}
        {map.stops.map((s) => (
          <g key={s.key} className={s.tone}>
            <path className="hm-dot hm-dot--stop" d={s.at} />
            <path className="hm-dot hm-dot--stop-in" d={s.at} />
            <path className="hm-dot hm-dot--stop-core" d={s.at} />
          </g>
        ))}
      </svg>
      {/* lights running up the route, the way we walk: their own layer, so the map is not drawn again as they move */}
      <svg className="hm hm--lights" viewBox={`${-WIDE / 2} 0 ${WIDE} ${long}`} preserveAspectRatio="none">
        {LIGHTS.map((k) => (
          <g key={k}>
            <path className="hm-light hm-light--halo" d="M 0 0 l 0.01 0" />
            <path className="hm-light" d="M 0 0 l 0.01 0" />
            <animateMotion dur={`${LIGHTS_S}s`} begin={`${(-k * LIGHTS_S) / LIGHTS.length}s`} repeatCount="indefinite" path={map.whole} />
          </g>
        ))}
      </svg>
      {/* the districts' names, written on the ground where we enter them, either side of the route */}
      {map.areas.map((a) => a.area && (
        <p key={a.tone} className={`hm-name ${a.tone}`} style={{ '--d': a.from }}>
          <span className="hm-name__n">{a.area.n}</span>
          <span className="hm-name__t">{a.area.name}<i>{a.count} services</i></span>
        </p>
      ))}
    </>
  )
}
