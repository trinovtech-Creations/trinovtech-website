import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import Landmark from '../components/Landmark.jsx'
import { setServiceArea, useServiceArea } from '../components/serviceArea.js'
import { ROADS, PINS } from '../components/serviceRoad.js'
import { pathLength, pathPoints } from '../components/pathPoints.js'
import { ourProducts, partnerProducts } from '../data/ourProducts.js'
import { services, serviceCategories } from '../data/services.js'
import { solutions } from '../data/solutions.js'
import { caseStudies } from '../data/caseStudies.js'
import { pillars } from '../data/about.js'
import { processSteps } from '../data/process.js'

// Home slides 2-7. Shared language: a numbered section label, a left-aligned
// heading, hairline dividers instead of boxes, brand navy/green only.
// `active` is true while the slide is on screen (starts auto-rotation).
// Elements with `ov-a` animate in when their slide becomes active.

const d = (n) => ({ '--d': n })
const ROTATE_MS = 6000


// Cycles 0..count-1 every ROTATE_MS while active and not paused.
function useRotation(count, active) {
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    if (!active || paused) return
    const t = setTimeout(() => setI((x) => (x + 1) % count), ROTATE_MS)
    return () => clearTimeout(t)
  }, [i, active, paused, count])
  const hold = { onMouseEnter: () => setPaused(true), onMouseLeave: () => setPaused(false) }
  return [i, setI, hold, paused]
}

function Label({ n, children }) {
  return (
    <p className="pro-label ov-a ov-a--fade" style={d(0)}>
      <span className="pro-label__n">{String(n).padStart(2, '0')}</span>
      <span className="pro-label__line" />
      {children}
    </p>
  )
}

function Title({ children, delay = 1 }) {
  return <h2 className="pro-title ov-a ov-a--up" style={d(delay)}>{children}</h2>
}

// Thin bar that fills over ROTATE_MS on the selected tab.
function TabTimer({ on, paused }) {
  return <span className={`pro-timer${on ? ' is-on' : ''}${paused ? ' is-paused' : ''}`} style={{ '--ms': `${ROTATE_MS}ms` }} />
}

/* ---------- 02 Services: a map, with a road that writes "road map" and the services as locations ---------- */
// The slide is a city map (MapBackdrop, the slide's bg). One road writes
// "road map" across it in running (joined, leaning) small letters, in the order a
// product is built: in from the left (Your idea), through the two words,
// out to the right (Launch). Each service area is a landmark building
// on the road. Every service is a location on the map: a symbol that stands
// for the service, with a blue location marker on top and its name under it,
// and links to the service. The locations are spread over the whole slide
// and each area's locations lie together in its own region of the map,
// tinted in the area's colour with a dashed border, around its landmark.
// Clicking a landmark picks out its region and locations; clicking it again,
// or Esc, clears that.
const pct = (v, total) => `${(v / total) * 100}%`

// Road samples in px on a map w by h (`vb`: the road's layout). The points come from our own reading of the
// path (pathPoints.js): asking the browser for them froze the page for seconds.
function sampleRoad(vb, w, h, n) {
  return pathPoints(vb.road, n).map(([x, y]) => ({ x: (x * w) / vb.W, y: (y * h) / vb.H }))
}

// Box of `el` inside `root`, from offsets plus each element's own translate
// (the pins' pop-in scale is left out, so the box is where they settle).
function boxIn(el, root) {
  let x = 0, y = 0
  for (let e = el; e && e !== root; e = e.offsetParent) {
    x += e.offsetLeft; y += e.offsetTop
    if (!e.classList.contains('rd-pin')) {
      const m = getComputedStyle(e).transform
      if (m && m !== 'none') { const v = m.match(/-?[\d.e]+/g).map(Number); x += v[4]; y += v[5] }
    }
  }
  return [x, y, x + el.offsetWidth, y + el.offsetHeight]
}

// A fixed number from 0 to 1 for a string, so the scatter and the bobbing are
// the same on every visit.
function hash01(str, salt) {
  let h = 2166136261 ^ (salt * 374761393)
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) }
  h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13
  return ((h >>> 0) % 100000) / 100000
}

const SPOT_GAP = 12 // px between two locations
const ROAD_COST = 140 // how much emptier (px to the nearest ball) a spot on the road must be to win over one off it

// Scatter the services' locations evenly over the whole slide, clear of the
// heading, the landmarks, the labels, the logo and each other, and off the
// road where there is room, and mark each area's region of the map. Returns
// each location's top-left corner and the regions, in px inside `root`.
function placeSpots(root, pins, groups, sizes, vb) {
  const W = root.clientWidth, H = root.clientHeight
  const tube = parseFloat(getComputedStyle(root.querySelector('.rd-road--base')).strokeWidth) || 40
  const road = sampleRoad(vb, W, H, 560)
  // The slide fills the screen when it is in view. Everything is measured
  // from layout offsets inside it, not from the screen, so neither a scroll in
  // progress nor the slide's zoom-in as it becomes active shifts the result.
  const slide = root.closest('.ov-slide') || document.body
  const pos = (el) => { let x = 0, y = 0; for (let e = el; e; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop } return [x, y] }
  const rp = pos(root), sp = pos(slide)
  const ox = rp[0] - sp[0], oy = rp[1] - sp[1]
  const sw = Math.min(slide.offsetWidth, window.innerWidth), sh = Math.min(slide.offsetHeight, window.innerHeight)
  // On screen the map may be drawn scaled: it zooms in as its slide becomes
  // active. If it is also lying back on the page road (width and height scaled
  // differently), each line of text has its own scale: its box tells it.
  const rb = root.getBoundingClientRect()
  const zoom = rb.width / (root.offsetWidth || 1) || 1
  const lying = Math.abs(rb.height / (root.offsetHeight || 1) - zoom) > 0.01
  const bounds = [12 - ox, 12 - oy, sw - 12 - ox, sh - 12 - oy]
  const pad = (r, m) => [r[0] - m, r[1] - m, r[2] + m, r[3] + m]
  const keep = []
  // the heading's lines of text (centred in their boxes)
  root.querySelectorAll('.rc-face--head > *').forEach((el) => {
    const range = document.createRange()
    range.selectNodeContents(el)
    const w = range.getBoundingClientRect().width / (lying ? el.getBoundingClientRect().width / (el.offsetWidth || 1) || 1 : zoom)
    const b = boxIn(el, root), cx = (b[0] + b[2]) / 2
    if (w) keep.push(pad([cx - w / 2, b[1], cx + w / 2, b[3]], 12))
  })
  // the landmarks (building and label) and the end labels
  root.querySelectorAll('.rd-pin__btn, .rd-pin__label, .rd-end').forEach((el) => keep.push(pad(boxIn(el, root), 8)))
  // the section label above the map; the logo, the back-to-top arrow and the
  // call buttons, which are fixed to the screen
  const label = root.parentElement?.querySelector('.pro-label')
  if (label) { const lp = pos(label); keep.push(pad([lp[0] - rp[0], lp[1] - rp[1], lp[0] - rp[0] + label.offsetWidth, lp[1] - rp[1] + label.offsetHeight], 10)) }
  const fixed = (r, m) => keep.push(pad([r.left - ox, r.top - oy, r.right - ox, r.bottom - oy], m))
  const logo = document.querySelector('.top-logo')
  if (logo) fixed(logo.getBoundingClientRect(), 12)
  keep.push([sw / 2 - 44 - ox, sh - 84 - oy, sw / 2 + 44 - ox, 1e5])
  keep.push([sw - 104 - ox, sh - 186 - oy, 1e5, 1e5])
  const hitsBox = (x, y, r, b) => {
    const dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3])
    return dx * dx + dy * dy < r * r
  }
  // every spot on a fine grid where the largest ball fits, with its distance
  // to the nearest edge of the screen and what it costs to sit on the road
  const rMax = Math.max(...Object.values(sizes)) / 2
  const step = 9
  const spots = []
  for (let y = bounds[1] + rMax; y <= bounds[3] - rMax; y += step) {
    for (let x = bounds[0] + rMax; x <= bounds[2] - rMax; x += step) {
      if (keep.some((b) => hitsBox(x, y, rMax + 6, b))) continue
      let d2 = Infinity
      for (const p of road) { const dx = p.x - x, dy = p.y - y, q = dx * dx + dy * dy; if (q < d2) d2 = q }
      const clear = Math.sqrt(d2) - tube / 2 - rMax // gap between the ball and the road; negative when they overlap
      const edge = Math.min(x - bounds[0], bounds[2] - x, y - bounds[1], bounds[3] - y) + 12
      spots.push({ x, y, edge, onRoad: clear >= 4 ? 0 : ROAD_COST + (4 - clear) * 0.5 })
    }
  }
  // Spread the balls over the whole slide: each next ball takes the spot
  // farthest from the balls already placed (an edge of the screen counts as a
  // ball mirrored in it, so the balls do not all line the edges). A spot on
  // the road is used only when the slide is too crowded to keep the road's
  // writing clear, and then only where it is much emptier than any spot off it.
  const count = groups.reduce((n, list) => n + list.length, 0)
  const scatter = (minGap, roadToo) => {
    const picked = []
    spots.forEach((s) => { s.near = Infinity })
    while (picked.length < count) {
      let best = null, bestScore = -Infinity
      for (const s of spots) {
        if (s.near < minGap || (s.onRoad && !roadToo)) continue
        const score = Math.min(s.near, s.edge * 2) - s.onRoad
        if (score > bestScore) { bestScore = score; best = s }
      }
      if (!best) break
      picked.push(best)
      for (const s of spots) { const dd = Math.hypot(s.x - best.x, s.y - best.y); if (dd < s.near) s.near = dd }
    }
    return picked
  }
  let picked = scatter(2 * rMax + SPOT_GAP, false)
  if (picked.length < count) picked = scatter(2 * rMax + 3, false) // a crowded screen: let them nearly touch
  if (picked.length < count) picked = scatter(2 * rMax + 3, true) // still no room: some sit on the road
  // Hand the spots out. Each area first takes the spots nearest its landmark;
  // then two spots of different areas are swapped whenever that brings both
  // nearer to the middle of their own area, until each area is one patch of
  // the map (its landmark counts double, so the patch stays around it).
  const home = [...root.querySelectorAll('.rd-pin__btn')].map((el) => { const b = boxIn(el, root); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2] })
  const pairs = []
  picked.forEach((s, i) => home.forEach((h, g) => pairs.push([Math.hypot(s.x - h[0], s.y - h[1]), i, g])))
  pairs.sort((a, b) => a[0] - b[0])
  const need = groups.map((list) => list.length)
  const owner = new Array(picked.length).fill(-1)
  for (const [, i, g] of pairs) {
    if (owner[i] >= 0 || !need[g]) continue
    owner[i] = g
    need[g]--
  }
  for (let pass = 0; pass < 12; pass++) {
    const mid = home.map((h, g) => {
      let x = h[0] * 2, y = h[1] * 2, n = 2
      owner.forEach((o, i) => { if (o === g) { x += picked[i].x; y += picked[i].y; n++ } })
      return [x / n, y / n]
    })
    const far = (i, g) => (picked[i].x - mid[g][0]) ** 2 + (picked[i].y - mid[g][1]) ** 2
    let swapped = false
    for (let i = 0; i < picked.length; i++) {
      for (let j = i + 1; j < picked.length; j++) {
        const gi = owner[i], gj = owner[j]
        if (gi < 0 || gj < 0 || gi === gj) continue
        if (far(i, gj) + far(j, gi) < far(i, gi) + far(j, gj) - 1) { owner[i] = gj; owner[j] = gi; swapped = true }
      }
    }
    if (!swapped) break
  }
  const out = []
  groups.forEach((list, g) => {
    const mine = picked.map((_, i) => i).filter((i) => owner[i] === g)
      .sort((a, b) => Math.hypot(picked[a].x - home[g][0], picked[a].y - home[g][1]) - Math.hypot(picked[b].x - home[g][0], picked[b].y - home[g][1]))
    mine.forEach((i, n) => {
      const s = list[n]
      if (!s) return
      const r = sizes[s.slug] / 2
      out.push({ slug: s.slug, x: picked[i].x - r, y: picked[i].y - r })
    })
  })

  // The areas' regions: every point of the slide belongs to the area of the
  // nearest location or landmark. Each of those gets its cell (the slide cut
  // by the line halfway to every other one); an area's region is its cells
  // together, and a border runs wherever two cells of different areas meet.
  const sites = [...picked.map((s, i) => [s.x, s.y, owner[i]]).filter((t) => t[2] >= 0), ...home.map((h, g) => [h[0], h[1], g])]
  const box = [-ox, -oy, sw - ox, sh - oy]
  const cells = []
  const borders = []
  sites.forEach(([x, y, g], i) => {
    // corners as [x, y, which site lies across the edge that starts here (-1: the slide's edge)]
    let poly = [[box[0], box[1], -1], [box[2], box[1], -1], [box[2], box[3], -1], [box[0], box[3], -1]]
    sites.forEach(([qx, qy], j) => {
      if (j === i || poly.length < 3) return
      const mx = (x + qx) / 2, my = (y + qy) / 2, dx = qx - x, dy = qy - y
      const side = (p) => (p[0] - mx) * dx + (p[1] - my) * dy // <= 0: nearer to this site
      const next = []
      poly.forEach((a, k) => {
        const b = poly[(k + 1) % poly.length], sa = side(a), sb = side(b)
        if (sa <= 0) next.push(a)
        if ((sa <= 0) !== (sb <= 0)) {
          const t = sa / (sa - sb)
          next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, sa <= 0 ? j : a[2]])
        }
      })
      poly = next
    })
    if (poly.length < 3) return
    cells.push({ g, pts: poly.map((p) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ') })
    poly.forEach((a, k) => {
      const j = a[2]
      if (j <= i || sites[j][2] === g) return
      const b = poly[(k + 1) % poly.length]
      borders.push(`M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`)
    })
  })
  return { spots: out, zones: { cells, borders: borders.join(''), box } }
}

// The Services map's contents as holograms for the page road (RoadSlide.jsx):
// one for each service (its icon, its area, its name and one line about it),
// area after area in the order of the road. Once the map lies flat they stand
// on the hologram map beyond it, each at its own location, an area to a district.
export function serviceSigns() {
  return PINS.filter((p) => serviceCategories.includes(p.c)).flatMap((p, i) =>
    services.filter((s) => s.category === p.c).map((s, j) => ({
      key: s.slug,
      tone: `rd--${p.k}`,
      first: j === 0, // starts its area's group
      area: { n: String(i + 1).padStart(2, '0'), name: p.c },
      body: (
        <Link className="hg" to={`/services/${s.slug}`} tabIndex={-1}>
          <span className="hg-ico"><Icon name={s.icon} size={22} mono /></span>
          <span className="hg-area">{String(i + 1).padStart(2, '0')} · {p.c}</span>
          <span className="hg-name">{s.title}</span>
          <span className="hg-say">{s.tagline}</span>
        </Link>
      ),
    })),
  )
}

export function ServicesSlide({ active }) {
  // The writing is on one line on a wide map and on two lines on a tall one (phones, tablets held upright);
  // on a small map the locations are small and carry no names. Both follow the map's own size (see below).
  const [kind, setKind] = useState(() => (typeof window !== 'undefined' && window.innerWidth <= 1100 && window.innerWidth < window.innerHeight * 0.9 ? 'stack' : 'line'))
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.innerWidth < 800)
  const vb = ROADS[kind]
  const pins = vb.pins.filter((p) => serviceCategories.includes(p.c))
  const lists = Object.fromEntries(pins.map((p) => [p.k, services.filter((s) => s.category === p.c)]))
  const sel = useServiceArea() // area whose locations are picked out
  const rootRef = useRef(null)
  const roadRef = useRef(null)
  const carsRef = useRef(null) // the style sheet that holds the lights' way along the road
  const [layout, setLayout] = useState(null) // each location's place (by service slug) and the areas' regions
  const spots = layout?.spots
  const zones = layout?.zones
  useEffect(() => () => setServiceArea(null), []) // clear when leaving the page

  // The locations' markers start to bob once the locations have made their entrance (about 4.4 s after the
  // slide opens), and stop when the slide is left: see .rd[data-live] in the CSS for why not at once.
  const [live, setLive] = useState(false)
  useEffect(() => {
    if (!active) return undefined
    const t = setTimeout(() => setLive(true), 4600)
    return () => { clearTimeout(t); setLive(false) }
  }, [active])

  // Esc clears the picked area
  useEffect(() => {
    if (!sel) return undefined
    const onKey = (e) => { if (e.key === 'Escape') setServiceArea(null) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [sel])

  // scatter the locations, again whenever the map changes size
  useLayoutEffect(() => {
    const root = rootRef.current, path = roadRef.current
    if (!root || !path) return undefined
    let frame = 0
    const run = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (!root.clientWidth || getComputedStyle(path.ownerSVGElement).display === 'none') return // no map here (small screens without the page road)
        // which map this size of screen gets; if that is not the one drawn, draw it first (this runs again then)
        const tall = root.clientWidth < root.clientHeight, small = root.clientWidth < 760 || root.clientHeight < 440
        if (tall !== (kind === 'stack') || small !== compact) { setKind(tall ? 'stack' : 'line'); setCompact(small); return }
        // The road is laid by sliding a dash along it. Its strokes are sized on
        // screen, so the dash must be as long as the road is on screen: without
        // this the road stops short of Launch on screens wider than the drawing.
        const drawn = sampleRoad(vb, root.offsetWidth, root.offsetHeight, 400)
        let onScreen = 0
        for (let i = 1; i < drawn.length; i++) onScreen += Math.hypot(drawn[i].x - drawn[i - 1].x, drawn[i].y - drawn[i - 1].y)
        root.style.setProperty('--pave', ((onScreen / pathLength(vb.road)) * 1.02).toFixed(3))
        // The lights that run along the road: their way as steps of a move from point to point, which the
        // browser's compositor plays by itself (a light moved along the path redraws the map on every frame).
        if (carsRef.current) carsRef.current.textContent = `@keyframes rd-drive{${drawn.map((q, i) => `${((i / (drawn.length - 1)) * 100).toFixed(3)}%{transform:translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px)}`).join('')}}`
        const sizes = {}
        root.querySelectorAll('.rd-loc').forEach((el) => { sizes[el.dataset.slug] = el.offsetWidth })
        const out = placeSpots(root, pins, pins.map((p) => lists[p.k]), sizes, vb)
        setLayout({ spots: Object.fromEntries(out.spots.map((m) => [m.slug, m])), zones: out.zones })
      })
    }
    run()
    const ro = new ResizeObserver(run)
    ro.observe(root)
    document.fonts?.ready.then(run)
    return () => { ro.disconnect(); cancelAnimationFrame(frame) }
  }, [kind, compact]) // the pins and services never change

  return (
    <>
      <Label n={2}>Services</Label>
      <div className={`rd rd--${kind}${compact ? ' rd--compact' : ''}`} ref={rootRef} data-open={sel || undefined} data-live={live ? '' : undefined} data-vb={`${vb.W} ${vb.H}`} data-unit={vb.unit.join(' ')}>
        <h2 className="sr-only">Idea to launch.</h2>
        {/* the areas' regions of the map, under the road */}
        {zones && (
          <svg className="rd-zones" aria-hidden="true">
            <defs>
              <linearGradient id="rd-zfade" gradientUnits="userSpaceOnUse" x1="0" y1={zones.box[1]} x2="0" y2={zones.box[3]}>
                <stop offset="0" stopColor="#fff" stopOpacity="0" />
                <stop offset="0.08" stopColor="#fff" />
                <stop offset="0.92" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </linearGradient>
              <mask id="rd-zmask" maskUnits="userSpaceOnUse" x={zones.box[0]} y={zones.box[1]} width={zones.box[2] - zones.box[0]} height={zones.box[3] - zones.box[1]}>
                <rect x={zones.box[0]} y={zones.box[1]} width={zones.box[2] - zones.box[0]} height={zones.box[3] - zones.box[1]} fill="url(#rd-zfade)" />
              </mask>
            </defs>
            <g mask="url(#rd-zmask)">
              {pins.map((p, g) => (
                <g key={p.k} className={`rd-zone rd--${p.k}${sel ? (sel === p.k ? ' is-on' : ' is-off') : ''}`}>
                  {zones.cells.filter((c) => c.g === g).map((c) => <polygon key={c.pts} points={c.pts} />)}
                </g>
              ))}
              <path className="rd-zone-border" d={zones.borders} />
            </g>
          </svg>
        )}
        {/* the road's glow while the map lies flat as a hologram (the page road) */}
        <svg className="rd-map rd-map--neon" viewBox={`0 0 ${vb.W} ${vb.H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="rd-road rd-neon--wide" d={vb.road} />
          <path className="rd-road rd-neon--near" d={vb.road} />
        </svg>
        <svg className="rd-map" viewBox={`0 0 ${vb.W} ${vb.H}`} preserveAspectRatio="none" aria-hidden="true">
          <path className="rd-track" d={vb.road} ref={roadRef} />
          <path className="rd-track rd-lead" d={vb.lead} />
          <path className="rd-road rd-road--shadow2" d={vb.road} pathLength="1" transform="translate(3 10)" />
          <path className="rd-road rd-road--shadow" d={vb.road} pathLength="1" transform="translate(1.5 5)" />
          <path className="rd-road rd-road--base" d={vb.road} pathLength="1" />
          <path className="rd-road rd-road--edge" d={vb.road} pathLength="1" />
          <path className="rd-road rd-road--top" d={vb.road} pathLength="1" />
          <path className="rd-road rd-road--line" d={vb.line} />
        </svg>
        {/* lights running along the road (their way: the rd-drive steps written into this style sheet when the map is measured) */}
        <style ref={carsRef} />
        <div className="rd-cars" aria-hidden="true">
          {[0, 1, 2].map((k) => <i key={k} className="rd-car" />)}
        </div>
        <span className="rd-end rd-end--start" aria-hidden="true" style={kind === 'stack' ? { top: `calc(${pct(vb.ends.start[1], vb.H)} + 12px)` } : undefined}>Your idea</span>
        <span className="rd-end rd-end--finish" aria-hidden="true" style={kind === 'stack' ? { top: `calc(${pct(vb.ends.finish[1], vb.H)} + 12px)`, right: 0 } : undefined}>Launch</span>

        {/* the services: locations on the map, each a link */}
        <div className="rd-locs">
          {pins.map((p) => lists[p.k].map((s) => {
            const at = spots?.[s.slug]
            const h = (n) => hash01(s.slug, n)
            return (
              <Link
                key={s.slug}
                to={`/services/${s.slug}`}
                data-slug={s.slug}
                className={`rd-loc rd--${p.k}${at ? ' is-placed' : ''}${sel ? (sel === p.k ? ' is-on' : ' is-off') : ''}`}
                style={{
                  ...(at ? { left: at.x, top: at.y } : null),
                  '--n': h(3), // when it appears
                }}
              >
                <span className="rd-loc__pin" aria-hidden="true" />
                <span className="rd-loc__sym" aria-hidden="true"><Icon name={s.icon} size={22} mono /></span>
                <span className="rd-loc__name">{s.title}</span>
              </Link>
            )
          }))}
        </div>

        {/* the heading */}
        <div className="rc">
          <div className="rc-face rc-face--head">
            <p className="rc-title" aria-hidden="true">Idea to launch.</p>
            <p className="rc-lead">{services.length} services. One team.</p>
          </div>
        </div>

        <ol className="rd-pins">
          {pins.map((p, i) => (
            <li
              key={p.k}
              className={`rd-pin rd-pin--${p.side} rd--${p.k}${sel === p.k ? ' is-sel' : ''} ov-a ov-a--pop`}
              style={{ ...d(3 + i * 0.5), left: pct(p.x, vb.W), top: pct(p.y, vb.H) }}
            >
              <button type="button" className="rd-pin__btn" onClick={() => setServiceArea(sel === p.k ? null : p.k)} aria-pressed={sel === p.k}>
                <span className="rd-pin__art"><Landmark kind={p.k} /></span>
                <span className="rd-pin__label">
                  <span className="rd-pin__n">{String(i + 1).padStart(2, '0')}</span>
                  <strong>{p.c}</strong>
                  <small>{lists[p.k].length} services</small>
                </span>
              </button>
              {/* small screens: the area's services as a list under the landmark */}
              <ul className="rd-pin__list">
                {lists[p.k].map((s) => (
                  <li key={s.slug}><Link to={`/services/${s.slug}`}>{s.title}</Link></li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </div>
    </>
  )
}

/* ---------- 03 Solutions: header row + hairline grid ---------- */
export function SolutionsSlide() {
  return (
    <>
      <div className="pro-header">
        <div>
          <Label n={3}>Solutions</Label>
          <Title>Solutions shaped around your industry.</Title>
        </div>
        <p className="pro-lead ov-a ov-a--up" style={d(2)}>
          Ten proven starting points, adapted to how your sector works.
        </p>
      </div>
      <div className="pro-grid pro-grid--5">
        {solutions.map((s, i) => (
          <Link key={s.slug} to={`/solutions/${s.slug}`} className="pro-cell ov-a ov-a--fade" style={d(4 + i * 0.4)}>
            <span className="pro-cell__icon"><Icon name={s.icon} size={22} /></span>
            <strong className="pro-cell__title">{s.title}</strong>
            <span className="pro-arrow" aria-hidden="true">→</span>
          </Link>
        ))}
      </div>
    </>
  )
}

/* ---------- 04 Work: project list + featured case study ---------- */
export function WorkSlide({ active }) {
  const [sel, setSel, hold, paused] = useRotation(caseStudies.length, active)
  const cs = caseStudies[sel]
  return (
    <div className="pro-split pro-split--work">
      <div className="pro-split__side">
        <Label n={4}>Work</Label>
        <Title>What we can build for you.</Title>
        <div className="pro-tabs pro-tabs--plain" role="tablist" aria-label="Projects" {...hold}>
          {caseStudies.map((c, i) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={i === sel}
              className={`pro-tab ov-a ov-a--left${i === sel ? ' is-sel' : ''}`}
              style={d(3 + i * 0.6)}
              onClick={() => setSel(i)}
            >
              <span className="pro-tab__num">{String(i + 1).padStart(2, '0')}</span>
              <span className="pro-tab__name">{c.title}</span>
              <TabTimer on={active && i === sel} paused={paused} />
            </button>
          ))}
        </div>
      </div>
      <div className="pro-split__main ov-a ov-a--up" style={d(5)} {...hold}>
        <article className="pro-case" key={cs.slug}>
          <Icon name={cs.icon} size={220} mono className="pro-case__bg" />
          <span className="pro-pill pro-swap" style={d(0)}>{cs.industry}</span>
          <h3 className="pro-case__title pro-swap" style={d(1)}>{cs.title}</h3>
          <p className="pro-case__text pro-swap" style={d(2)}>{cs.summary}</p>
          <dl className="pro-stats pro-swap" style={d(3)}>
            {cs.results.map((r) => (
              <div key={r.label}><dt>{r.value}</dt><dd>{r.label}</dd></div>
            ))}
          </dl>
          <Link to={`/work/${cs.slug}`} className="pro-link pro-swap" style={d(4)}>View case study <span aria-hidden="true">→</span></Link>
        </article>
      </div>
    </div>
  )
}

/* ---------- 05 Products: statement + 2x2 hairline grid ---------- */
export function ProductsSlide() {
  const c = partnerProducts[0] // partner, status and contact are the same for both
  return (
    <div className="pro-split pro-split--prod">
      <div className="pro-split__side">
        <Label n={5}>Products</Label>
        <Title>Products we build and run ourselves.</Title>
        <p className="pro-lead ov-a ov-a--up" style={d(2)}>
          Our own apps, and products we build with partners.
        </p>
      </div>
      <div className="pro-split__main">
        <div className="pro-soon ov-a ov-a--fade" style={d(3)}>
          <div className="pro-soon__head">
            <span className="pro-soon__with">With our partner <b>{c.partner}</b></span>
            <span className="pro-soon__tag">{c.status}</span>
          </div>
          <div className="pro-duo">
            {partnerProducts.map((p) => (
              <Link key={p.name} to={p.page} className="pro-duo__item">
                <span className="pro-app"><Icon name={p.icon} mono size={26} /></span>
                <span className="pro-duo__body">
                  <strong className="pro-soon__name">{p.name}{p.full && <small>{p.full}</small>}</strong>
                  <span className="pro-duo__text">{p.short}</span>
                  <span className="pro-link pro-duo__more">Meet {p.name} <span aria-hidden="true">→</span></span>
                </span>
              </Link>
            ))}
          </div>
          <p className="pro-soon__ask">
            <span>For enquiries:</span>
            <strong>{c.contact.name}</strong>
            <a href={`tel:${c.contact.tel}`}><Icon name="phone" mono size={16} />{c.contact.phone}</a>
          </p>
        </div>
        <div className="pro-grid pro-grid--2">
          {ourProducts.map((p, i) => (
            <div key={p.name} className="pro-cell pro-cell--product ov-a ov-a--fade" style={d(4 + i)}>
              <span className="pro-app"><Icon name={p.icon} mono size={26} /></span>
              <span className="pro-cell__body">
                <strong className="pro-cell__title">{p.name}</strong>
                {p.text && <span className="pro-cell__text">{p.text}</span>}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---------- 06 About: mission statement + process steps ---------- */
export function AboutSlide() {
  const mission = pillars[0]
  return (
    <div className="pro-split pro-split--about">
      <div className="pro-split__side">
        <Label n={6}>About us</Label>
        <p className="pro-quote ov-a ov-a--up" style={d(1)}>{mission.statement}</p>
        <p className="pro-links ov-a ov-a--fade" style={d(3)}>
          {pillars.map((p) => (
            <Link key={p.slug} to={`/about/${p.slug}`} className="pro-link">{p.card} <span aria-hidden="true">→</span></Link>
          ))}
        </p>
      </div>
      <div className="pro-split__main">
        <p className="pro-mini ov-a ov-a--fade" style={d(3)}>How we work</p>
        <ol className="pro-steps">
          {processSteps.map((s, i) => (
            <li key={s.slug} className="ov-a ov-a--up" style={d(4 + i * 0.7)}>
              <Link to={`/how-we-work/${s.slug}`} className="pro-step">
                <span className="pro-step__n">{String(i + 1).padStart(2, '0')}</span>
                <strong>{s.step}</strong>
                <span className="pro-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

/* ---------- 07 Contact: heading + contact rows ---------- */
export function ContactSlide() {
  const rows = [
    { label: 'Call', value: '+91 73958 81708', href: 'tel:+917395881708', icon: 'phone' },
    { label: 'WhatsApp', value: '+91 91504 11708', href: 'https://wa.me/919150411708', icon: 'whatsapp', ext: true },
    { label: 'Email', value: 'info@trinovtech.in', href: 'mailto:info@trinovtech.in', icon: 'mail' },
  ]
  return (
    <>
      <div className="pro-split pro-split--contact">
        <div className="pro-split__side">
          <Label n={7}>Contact</Label>
          <h2 className="pro-title pro-title--xl ov-a ov-a--up" style={d(1)}>
            Have a product in mind? <span>Let&apos;s talk.</span>
          </h2>
          <p className="pro-lead ov-a ov-a--up" style={d(2)}>
            Tell us what you are building.
          </p>
        </div>
        <div className="pro-split__main">
          <ul className="pro-contact">
            {rows.map((r, i) => (
              <li key={r.label} className="ov-a ov-a--up" style={d(3 + i * 0.7)}>
                <a href={r.href} {...(r.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <span className="pro-contact__icon"><Icon name={r.icon} mono size={20} /></span>
                  <span className="pro-contact__body">
                    <span className="pro-mini">{r.label}</span>
                    <strong>{r.value}</strong>
                  </span>
                  <span className="pro-arrow" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
            <li className="ov-a ov-a--up" style={d(5.5)}>
              <span className="pro-contact__static">
                <span className="pro-contact__icon"><Icon name="pin" mono size={20} /></span>
                <span className="pro-contact__body">
                  <span className="pro-mini">Office</span>
                  <strong>Coimbatore, Tamil Nadu, India</strong>
                </span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </>
  )
}
