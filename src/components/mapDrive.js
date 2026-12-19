// The drive along the Services map's own road (RoadSlide.jsx).
//
// Once the map lies flat, the view zooms in to where its road starts (the
// foot of the "r" of "road map") and from there we are taken along
// the whole road, through every bend of the writing, as a navigation app
// would: a marker runs along the road, the view follows it, and the services
// stand beside the road as holograms, two at each stop.
//
// The world we drive through is the map itself, enlarged. It is drawn in
// light on a canvas, in the same perspective the flat map is seen in: a city's
// street grid, and on it the road, in the colour of the area of services it
// runs through. Nothing here knows about React or the page: it is geometry
// and drawing.
//
//   buildWorld()   the road as points, where the view looks and stands at each
//                  of them, the stops and where their holograms stand, the streets
//   poseAt()       the view at a point of the road, or anywhere between the whole
//                  map seen from above (lift 1) and the drive (lift 0)
//   project()      a point of the world on the screen
//   drawGround()   the streets, the road, the stops
//   drawFx()       what moves while we stand still: the marker and the lights
//
// Lengths: "map px" are px of the upright map on the page; "road px" are px at
// the scale we drive at (the map enlarged by kx across and ky down, which
// differ: the writing is stretched along its line, so that its narrow letters
// become bends wide enough to drive).

const rad = Math.PI / 180
const GRID_TURN = 7 * rad // the street grid's turn, as on the Services map
const GLASS = [5, 12, 25] // the dark glass the map of light is drawn on
const PLAIN = [96, 165, 235] // light outside any area
const STEP = 6 // road px between two points of the road
const FAR = 3.3 // screens ahead: as far as the ground is drawn (the haze hides the rest)
const DASH = 5 // points in one dash-and-gap of the centre line (the first 3 are the dash)
const LIGHTS = 7 // lights running up the road ahead of us

export const ANCHOR = 0.2 // of the screen's height: where we stand, above the bottom edge of the ground
const EYE = 1.25 // the eye's distance from the screen, in screen heights (as the upright map falls in CSS)
const EYE_AT = 0.32 // and its height, from the top of the screen

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const smooth = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t) }
const wrap = (a) => { let d = a % (2 * Math.PI); if (d > Math.PI) d -= 2 * Math.PI; if (d <= -Math.PI) d += 2 * Math.PI; return d }
const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`
const mix = (c, to, k) => [Math.round(c[0] + (to[0] - c[0]) * k), Math.round(c[1] + (to[1] - c[1]) * k), Math.round(c[2] + (to[2] - c[2]) * k)]

// A fixed pseudo-random sequence, so the streets are the same on every visit.
function seeded(seed) {
  let a = seed
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
// and a fixed number from 0 to 1 for a block of the grid
function hash2(i, j, salt) {
  let h = Math.imul(i + 7919, 374761393) ^ Math.imul(j + 104729, 668265263) ^ Math.imul(salt + 1, 2246822519)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

// The average of each value with its neighbours, `half` to either side.
function average(src, half) {
  const n = src.length, sum = new Float64Array(n + 1), out = new Float32Array(n)
  for (let i = 0; i < n; i++) sum[i + 1] = sum[i] + src[i]
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - half), b = Math.min(n - 1, i + half); out[i] = (sum[b + 1] - sum[a]) / (b - a + 1) }
  return out
}

// raw       the road as points in map px, evenly along its drawing ([x, y] pairs)
// startAt   the index in raw where the road proper starts (the foot of the "r")
// W, H      the map's size on the page; vw, vh: the screen
// unit      [across, up]: map px in one unit of the letters
// groups    the areas in the order of the road: { tone: [r, g, b], count }
export function buildWorld({ raw, startAt, W, H, vw, vh, unit, groups }) {
  // The scale of the drive. A letter's stem lies across our way (we look along the line of writing) and
  // must fit the screen's width; the bends follow each other along our way, half a screen apart.
  const lat = Math.min(0.8 * vh, 0.62 * vw) // road px a stem is long
  const fwd = 0.5 * vh // road px from one arch of the "m" to the next
  const kx = fwd / (120 * unit[0]), ky = lat / (240 * unit[1])
  const thin = clamp(lat / 720, 0.6, 1) // roads and streets are narrower on a small screen

  // the road as points STEP apart
  const m = raw.length
  const cum = new Float64Array(m)
  for (let j = 1; j < m; j++) cum[j] = cum[j - 1] + Math.hypot((raw[j][0] - raw[j - 1][0]) * kx, (raw[j][1] - raw[j - 1][1]) * ky)
  // it ends where it leaves the map on the right; the road beyond is drawn for a while, so that it runs on into the haze
  let endAt = m - 1
  while (endAt > startAt && raw[endAt][0] > W * 0.985) endAt--
  const total = Math.min(cum[m - 1], cum[endAt] + 4 * vh)
  const n = Math.floor(total / STEP) + 1
  const PX = new Float32Array(n), PY = new Float32Array(n)
  for (let i = 0, j = 1; i < n; i++) {
    const s = i * STEP
    while (j < m - 1 && cum[j] < s) j++
    const t = cum[j] > cum[j - 1] ? (s - cum[j - 1]) / (cum[j] - cum[j - 1]) : 0
    PX[i] = (raw[j - 1][0] + (raw[j][0] - raw[j - 1][0]) * t) * kx
    PY[i] = (raw[j - 1][1] + (raw[j][1] - raw[j - 1][1]) * t) * ky
  }
  const first = Math.round(cum[startAt] / STEP), last = Math.min(n - 1, Math.round(cum[endAt] / STEP))

  // where the road runs over itself again (back down a stem it came up): no second centre line there
  const again = new Uint8Array(n)
  {
    const cell = STEP * 2, seen = new Map()
    const key = (x, y) => (Math.floor(x / cell) + 4096) * 16384 + Math.floor(y / cell) + 4096
    for (let i = 0; i < n; i++) {
      const x = PX[i], y = PY[i]
      search: for (let dx = -1; dx <= 1; dx++) {
        for (let dy = -1; dy <= 1; dy++) {
          const list = seen.get(key(x + dx * cell, y + dy * cell))
          if (!list) continue
          for (const q of list) if (q < i - 14 && (PX[q] - x) ** 2 + (PY[q] - y) ** 2 < (STEP * 0.8) ** 2) { again[i] = 1; break search }
        }
      }
      const k = key(x, y)
      if (seen.has(k)) seen.get(k).push(i); else seen.set(k, [i])
    }
  }
  // sharp turns (the foot of a stem, the ends of arms): the road is rounded off there
  const corner = new Uint8Array(n)
  for (let i = 2; i < n - 2; i++) {
    const a = Math.atan2(PY[i] - PY[i - 2], PX[i] - PX[i - 2]), b = Math.atan2(PY[i + 2] - PY[i], PX[i + 2] - PX[i])
    if (Math.abs(wrap(b - a)) > 0.45) corner[i] = 1
  }

  // Where the view looks at each point: not along the road (the writing turns back on itself at every arch,
  // and the view would spin), but the way the road is going on the whole: from a point some way behind us
  // to a point a good way ahead. It leans into the bends, and turns round only where the line of writing does.
  const calm = Math.max(lat, 0.55 * vh) // on a narrow screen the stems are short: the view still takes its time
  const ahead = Math.round((3 * calm + 1.5 * fwd) / STEP), behind = Math.round((1.2 * calm + 0.6 * fwd) / STEP)
  let look = new Float32Array(n)
  for (let i = 0, was = 0, turned = 0; i < n; i++) {
    const a = Math.max(0, i - behind), b = Math.min(n - 1, i + ahead)
    const dx = PX[b] - PX[a], dy = PY[b] - PY[a]
    const now = Math.hypot(dx, dy) > STEP * 4 ? Math.atan2(dy, dx) : was
    turned = i ? turned + wrap(now - was) : now // counted on past half a turn, so that it never jumps
    was = now
    look[i] = turned
  }
  look = average(look, Math.round((0.8 * calm) / STEP))
  {
    // and never faster than a quarter turn in a stem and a half of road
    const most = ((Math.PI / 2) / (1.5 * calm)) * STEP
    const up = new Float32Array(look), down = new Float32Array(look)
    for (let i = 1; i < n; i++) up[i] = clamp(up[i], up[i - 1] - most, up[i - 1] + most)
    for (let i = n - 2; i >= 0; i--) down[i] = clamp(down[i], down[i + 1] - most, down[i + 1] + most)
    for (let i = 0; i < n; i++) look[i] = (up[i] + down[i]) / 2
  }
  // Where the view stands: partly on the marker, partly on the road's middle course around it, so that
  // it glides on while the marker runs up a stem and down the next.
  const follow = vw > 2.2 * lat ? 0.45 : 0.62 // a narrow screen keeps closer to the marker
  const half = Math.round((1.5 * lat) / STEP)
  const MX = average(PX, half), MY = average(PY, half)
  const CX = new Float32Array(n), CY = new Float32Array(n)
  for (let i = 0; i < n; i++) { CX[i] = PX[i] * follow + MX[i] * (1 - follow); CY[i] = PY[i] * follow + MY[i] * (1 - follow) }

  // The holograms: two at a stop where the screen is wide enough to show them side by side with the road
  // between them, otherwise one behind the other.
  const hw = clamp(Math.max(Math.min(0.3 * vw, 0.5 * vh), Math.min(0.68 * vw, 0.34 * vh)), 200, 620) // a hologram's width
  const a = ANCHOR * vh
  const room = (vw / 2 - 0.5 * hw * 0.87 - 12) / 0.87
  const wide = room >= 0.66 * hw
  const off = wide ? Math.min(0.86 * hw, room) : Math.max(0, room)
  const spots = wide ? [[-off, a - 0.045 * vh], [off, a + 0.1 * vh]] : [[-off, a + 0.17 * vh], [off, a + 0.56 * vh]] // on the ground, as seen from the stop: [across, ahead]

  // The stops: the services two by two, area after area, evenly along the road.
  const pairs = []
  let nth = 0
  groups.forEach((g, area) => { for (let j = 0; j < g.count; j += 2) { pairs.push({ area, items: g.count - j > 1 ? [nth, nth + 1] : [nth] }); nth += pairs[pairs.length - 1].items.length } })
  const from = first * STEP + 0.3 * lat, to = last * STEP - 1.1 * lat
  const hop = (to - from) / Math.max(1, pairs.length - 1)
  const stops = pairs.map((p, k) => {
    const s = from + hop * k, i = Math.round(s / STEP)
    const h = look[i], ch = Math.cos(h), sh = Math.sin(h)
    return {
      ...p, s, i, x: PX[i], y: PY[i],
      // each hologram's place in the world: where it stands on the ground when we are at the stop
      spots: p.items.map((item, q) => {
        const [X, T] = spots[q]
        return { item, x: CX[i] - X * sh + (T - a) * ch, y: CY[i] + X * ch + (T - a) * sh }
      }),
    }
  })
  // an area's stretch of road starts halfway between the last stop before it and its first one
  const cuts = groups.map((g, area) => { const k = stops.findIndex((p) => p.area === area); return k > 0 ? (stops[k - 1].s + stops[k].s) / 2 : 0 })
  const AR = new Uint8Array(n)
  for (let i = 0, area = 0; i < n; i++) { while (area < cuts.length - 1 && i * STEP >= cuts[area + 1]) area++; AR[i] = area }

  // The streets: a grid turned a little, in its own frame (u along the cross streets, v along the avenues).
  const cg = Math.cos(GRID_TURN), sg = Math.sin(GRID_TURN)
  let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
  for (let i = 0; i < n; i += 8) {
    const u = PX[i] * cg + PY[i] * sg, v = -PX[i] * sg + PY[i] * cg
    u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v)
  }
  const around = 5 * Math.max(vw, vh)
  const rnd = seeded(47)
  const lines = (lo, hi, min, more) => {
    const at = [], fat = []
    for (let p = lo - around, k = 0; p < hi + around; k++) { at.push(p); fat.push(k % 4 === 1 ? 1 : 0); p += (min + rnd() * more) * thin }
    return { at: Float32Array.from(at), fat: Uint8Array.from(fat) }
  }
  const cols = lines(u0, u1, 124, 80), rows = lines(v0, v1, 118, 74)

  return {
    n, PX, PY, CX, CY, look, again, corner, AR, first, last, total: (n - 1) * STEP, stops, hop, cuts, groups,
    kx, ky, lat, fwd, thin, hw, vw, vh, cols, rows, cg, sg,
    start: first * STEP, end: last * STEP,
  }
}

// The view at `arc` road px along the road, `lift` of the way up from the drive (0) to the whole map seen
// from above as it lies on the page (1). `home`: the upright map's top left corner on the screen, in px.
// Returns where the view stands (cx, cy, in road px) and looks (h), the scale across and down (sx, sy:
// 1 on the drive), and the marker's place (px, py) and index (i).
export function poseAt(w, arc, lift, home) {
  const f = clamp(arc / STEP, 0, w.n - 1.001), i = Math.floor(f), t = f - i
  const px = w.PX[i] + (w.PX[i + 1] - w.PX[i]) * t, py = w.PY[i] + (w.PY[i + 1] - w.PY[i]) * t
  const nx = w.CX[i] + (w.CX[i + 1] - w.CX[i]) * t, ny = w.CY[i] + (w.CY[i + 1] - w.CY[i]) * t
  const nh = w.look[i] + (w.look[i + 1] - w.look[i]) * t
  if (lift < 0.0005) return { cx: nx, cy: ny, h: nh, sx: 1, sy: 1, px, py, i, t }
  // From above: north is up (h = -90 degrees), a road px is 1 / kx map px across and 1 / ky down. In between,
  // the scale goes over evenly in zoom steps, the view turns evenly, and the place we are zooming in to moves
  // in a straight line on the screen from where it is on the map to where we stand.
  const e = 1 - lift
  const north = -Math.PI / 2
  const h = north + wrap(nh - north) * e
  const sx = Math.exp(-Math.log(w.kx) * lift), sy = Math.exp(-Math.log(w.ky) * lift)
  const a = ANCHOR * w.vh
  const X = (nx / w.kx - (w.vw / 2 - home[0])) * lift, T = -(ny / w.ky - (w.vh - a - home[1])) * lift
  const ch = Math.cos(h), sh = Math.sin(h)
  return { cx: nx - (-X * sh + T * ch) / sx, cy: ny - (X * ch + T * sh) / sy, h, sx, sy, px, py, i, t }
}

// The numbers a pose and a tilt (degrees) give for drawing: kept in one object, filled in by `view`.
export function view(w, pose, tilt) {
  const th = tilt * rad
  return {
    ...pose, ch: Math.cos(pose.h), sh: Math.sin(pose.h), ct: Math.cos(th), st: Math.sin(th),
    a: ANCHOR * w.vh, d: EYE * w.vh, oy: EYE_AT * w.vh, hx: w.vw / 2, vh: w.vh,
  }
}
// A point of the world (road px) on the screen: [x, y, size there (1 at the bottom edge), how far ahead on the ground].
export function project(v, x, y) {
  const dx = (x - v.cx) * v.sx, dy = (y - v.cy) * v.sy
  const X = -dx * v.sh + dy * v.ch, T = v.a + dx * v.ch + dy * v.sh
  const f = v.d / (v.d + Math.max(T, -0.5 * v.d) * v.st)
  return [v.hx + X * f, v.oy + (v.vh - T * v.ct - v.oy) * f, f, T]
}
// The upright map's sheet lies on the same ground: the CSS matrix that keeps it there in this view.
export function sheetMatrix(w, v, home) {
  const ax = w.kx * v.sx, ay = w.ky * v.sy
  const bx = (-home[0] * w.kx - v.cx) * v.sx, by = (-home[1] * w.ky - v.cy) * v.sy
  const m = [-ax * v.sh, -ax * v.ch, ay * v.ch, -ay * v.sh, v.hx - bx * v.sh + by * v.ch, v.vh - v.a - bx * v.ch - by * v.sh]
  return `matrix(${m.map((x) => x.toFixed(5)).join(',')})`
}

// The colour of light at a point of the road: its area's, going over to the next area's at the border.
function tintAt(w, arc) {
  let area = 0
  while (area < w.cuts.length - 1 && arc >= w.cuts[area + 1]) area++
  const here = w.groups[area].tone
  const blend = w.lat * 0.7
  if (area < w.cuts.length - 1 && w.cuts[area + 1] - arc < blend) return mix(here, w.groups[area + 1].tone, smooth(1 - (w.cuts[area + 1] - arc) / blend) * 0.5)
  if (area > 0 && arc - w.cuts[area] < blend) return mix(here, w.groups[area - 1].tone, smooth(1 - (arc - w.cuts[area]) / blend) * 0.5)
  return here
}

let BX = new Float32Array(0), BT = new Float32Array(0), NX = new Float32Array(0), NT = new Float32Array(0), SEEN = new Uint8Array(0)

// The ground. o: { arc, road, grid, lit: how strongly the road, the streets and all of it show (0 to 1);
// tube: the road's width on the upright map, in px; stopsOn: for each stop, how strongly it shows }
export function drawGround(ctx, w, v, o) {
  const { hx, d, oy, vh, ct, st, ch, sh, a } = v
  ctx.clearRect(0, 0, w.vw, w.vh)
  if (o.lit < 0.01) return
  const far = FAR * vh, near = -0.05 * vh
  const put = (X, T) => { const f = d / (d + T * st); return [hx + X * f, oy + (vh - T * ct - oy) * f] }
  // a point of the world on the ground: across (X) and ahead (T)
  const gx = (x, y) => -(x - v.cx) * v.sx * sh + (y - v.cy) * v.sy * ch
  const gt = (x, y) => a + (x - v.cx) * v.sx * ch + (y - v.cy) * v.sy * sh
  const zoom = Math.max(v.sx, v.sy)

  // ---- the streets and blocks: only when we are close enough to tell them apart ----
  const grid = o.grid * o.lit * smooth((zoom - 0.22) / 0.3)
  if (grid > 0.01) {
    const tint = o.tint || PLAIN
    const { cg, sg, cols, rows } = w
    // the ground in sight (a trapezium), as a box in the grid's frame
    const wn = hx + 40, wf = (hx * (d + far * st)) / d + 40
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity
    for (const [X, T] of [[-wn, near], [wn, near], [wf, far], [-wf, far]]) {
      const dx = (-X * sh + (T - a) * ch) / v.sx + v.cx, dy = (X * ch + (T - a) * sh) / v.sy + v.cy
      const gu = dx * cg + dy * sg, gv = -dx * sg + dy * cg
      u0 = Math.min(u0, gu); u1 = Math.max(u1, gu); v0 = Math.min(v0, gv); v1 = Math.max(v1, gv)
    }
    const lower = (arr, x) => { let lo = 0, hi = arr.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (arr[mid] < x) lo = mid + 1; else hi = mid } return lo }
    const c0 = Math.max(0, lower(cols.at, u0) - 1), c1 = Math.min(cols.at.length - 1, lower(cols.at, u1))
    const r0 = Math.max(0, lower(rows.at, v0) - 1), r1 = Math.min(rows.at.length - 1, lower(rows.at, v1))
    // a point of the grid on the ground
    const X_ = (gu, gv) => gx(gu * cg - gv * sg, gu * sg + gv * cg), T_ = (gu, gv) => gt(gu * cg - gv * sg, gu * sg + gv * cg)
    // a straight street, cut to the ground in sight
    const street = (ua, va, ub, vb) => {
      let Xa = X_(ua, va), Ta = T_(ua, va), Xb = X_(ub, vb), Tb = T_(ub, vb)
      if ((Ta < near && Tb < near) || (Ta > far && Tb > far)) return
      const cut = (lim) => { const k = (lim - Ta) / (Tb - Ta); return [Xa + (Xb - Xa) * k, lim] }
      if (Ta < near) [Xa, Ta] = cut(near); else if (Ta > far) [Xa, Ta] = cut(far)
      if (Tb < near) [Xb, Tb] = cut(near); else if (Tb > far) [Xb, Tb] = cut(far)
      const p = put(Xa, Ta), q = put(Xb, Tb)
      ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1])
    }
    ctx.globalAlpha = grid
    // blocks and parks between the streets
    if ((c1 - c0) * (r1 - r0) < 2600 && zoom > 0.4) {
      const gap = 9 * w.thin
      const plots = new Path2D(), parks = new Path2D()
      const box = (path, ua, va, ub, vb) => {
        const pts = [[ua, va], [ub, va], [ub, vb], [ua, vb]].map(([gu, gv]) => [X_(gu, gv), T_(gu, gv)])
        if (pts.every((p) => p[1] < near) || pts.every((p) => p[1] > far)) return
        const scr = pts.map((p) => put(p[0], Math.max(near, p[1])))
        if (scr.every((p) => p[0] < -30) || scr.every((p) => p[0] > w.vw + 30)) return
        // back to the first corner by a line: closePath() measures the whole path so far on every call, which with
        // two thousand blocks in one path was the largest single cost of a frame of the drive
        path.moveTo(scr[0][0], scr[0][1]); for (let k = 1; k < 4; k++) path.lineTo(scr[k][0], scr[k][1]); path.lineTo(scr[0][0], scr[0][1])
      }
      for (let r = r0; r < r1; r++) {
        const va = rows.at[r] + gap, vb = rows.at[r + 1] - gap
        for (let c = c0; c < c1; c++) {
          const ua = cols.at[c] + gap, ub = cols.at[c + 1] - gap
          const pick = hash2(r, c, 0)
          if (pick < 0.06) { box(parks, ua + 4, va + 4, ub - 4, vb - 4); continue }
          if (pick < 0.42) continue
          const split = hash2(r, c, 1), part = hash2(r, c, 2)
          if (split < 0.4) box(plots, ua, va, ub, vb)
          else if (split < 0.75) { const mid = ua + (ub - ua) * (0.35 + part * 0.3); box(plots, ua, va, mid - 4, vb); box(plots, mid + 4, va, ub, vb) }
          else { const mid = va + (vb - va) * (0.4 + part * 0.2); box(plots, ua, va, ub, mid - 4); box(plots, ua, mid + 4, ub, vb) }
        }
      }
      ctx.fillStyle = rgba(tint, 0.11); ctx.fill(plots)
      ctx.strokeStyle = rgba(tint, 0.36); ctx.lineWidth = 1; ctx.stroke(plots)
      ctx.fillStyle = 'rgba(40,210,150,0.13)'; ctx.fill(parks)
      ctx.strokeStyle = 'rgba(60,225,165,0.5)'; ctx.setLineDash([3, 4]); ctx.stroke(parks); ctx.setLineDash([])
    }
    for (const fat of [0, 1]) {
      ctx.beginPath()
      for (let r = r0; r <= r1; r++) if (rows.fat[r] === fat) street(u0, rows.at[r], u1, rows.at[r])
      for (let c = c0; c <= c1; c++) if (cols.fat[c] === fat) street(cols.at[c], v0, cols.at[c], v1)
      ctx.strokeStyle = rgba(tint, fat ? 0.6 : 0.4); ctx.lineWidth = (fat ? 3.2 : 1.4) * w.thin; ctx.stroke()
    }
  }

  // ---- the road ----
  const road = o.road * o.lit
  if (road > 0.01) {
    // every `stride`-th point of the road on the ground, and which of them are in sight
    const stride = Math.max(1, Math.round(5 / (STEP * zoom)))
    const count = Math.ceil(w.n / stride)
    if (BX.length < count) { BX = new Float32Array(count); BT = new Float32Array(count); NX = new Float32Array(count); NT = new Float32Array(count); SEEN = new Uint8Array(count) }
    for (let k = 0; k < count; k++) {
      const i = k * stride, dx = (w.PX[i] - v.cx) * v.sx, dy = (w.PY[i] - v.cy) * v.sy
      const X = -dx * sh + dy * ch, T = a + dx * ch + dy * sh
      BX[k] = X; BT[k] = T
      SEEN[k] = T > near - 70 && T < far + 70 && Math.abs(X) < (hx * (d + Math.max(T, 0) * st)) / d + 90 ? 1 : 0
    }
    // which way is "across the road" at each of them
    for (let k = 0, lx = 1, lt = 0; k < count; k++) {
      const p = Math.max(0, k - 1), q = Math.min(count - 1, k + 1)
      let tx = BX[q] - BX[p], tt = BT[q] - BT[p], len = Math.hypot(tx, tt)
      if (len < 0.5) { tx = BX[q] - BX[k]; tt = BT[q] - BT[k]; len = Math.hypot(tx, tt) }
      if (len > 0.01) { lx = -tt / len; lt = tx / len }
      NX[k] = lx; NT[k] = lt
    }
    // stretches in sight, each in one area
    const runs = []
    for (let k = 0, k0 = -1, area = 0; k <= count; k++) {
      const on = k < count && SEEN[k], ar = k < count ? w.AR[k * stride] : 0
      if (on && k0 < 0) { k0 = k; area = ar } else if (k0 >= 0 && (!on || ar !== area)) {
        const k1 = on ? k : k - 1
        if (k1 > k0) runs.push([k0, k1, area])
        k0 = on ? k : -1; area = ar
      }
    }
    // the road's width goes from what it is on the upright map (seen from above) to what it is on the drive
    const lifted = smooth((1 / zoom - 1) / (Math.min(w.kx, w.ky) - 1 || 1))
    const wide = (px) => px * w.thin * (1 - lifted) + (o.tube / 2) * (px / 15) * lifted
    const ribbon = (half, k0, k1) => {
      for (let k = k0; k <= k1; k++) { const p = put(BX[k] + NX[k] * half, Math.max(near, BT[k] + NT[k] * half)); if (k === k0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]) }
      for (let k = k1; k >= k0; k--) { const p = put(BX[k] - NX[k] * half, Math.max(near, BT[k] - NT[k] * half)); ctx.lineTo(p[0], p[1]) }
      // not closed by hand: a shape that is only filled closes itself (and closePath() is slow on a long path)
    }
    // a round patch on the ground (a circle lying flat): where the road turns sharply, the stops, the pads
    const disc = (X, T, r) => {
      if (T < near) return
      const f = d / (d + T * st), y = oy + (vh - T * ct - oy) * f, x = hx + X * f
      const ry = r * f * (ct + ((y - oy) * st) / d)
      ctx.moveTo(x + r * f, y); ctx.ellipse(x, y, r * f, Math.abs(ry), 0, 0, Math.PI * 2)
    }
    const areas = [...new Set(runs.map((r) => r[2]))]
    const layer = (half, colour) => {
      for (const area of areas) {
        ctx.beginPath()
        for (const [k0, k1, ar] of runs) {
          if (ar !== area) continue
          ribbon(half, k0, k1)
          if (stride < 4) for (let k = k0; k <= k1; k++) { const i = k * stride; if (w.corner[i] || (stride > 1 && w.corner[Math.min(w.n - 1, i + 1)])) disc(BX[k], BT[k], half) }
        }
        ctx.fillStyle = colour(w.groups[area].tone); ctx.fill('nonzero')
      }
    }
    ctx.globalAlpha = road
    layer(wide(33), (c) => rgba(c, 0.17)) // its glow
    layer(wide(15), (c) => rgba(mix(c, [255, 255, 255], 0.45), 1)) // its two edge lines
    layer(wide(12.5), (c) => rgba(mix(GLASS, c, 0.28), 1)) // its bed
    // the dashed centre line, each stretch once
    if (stride === 1) {
      const half = 1.25 * w.thin
      ctx.beginPath()
      for (const [k0, k1] of runs) {
        for (let k = k0; k < k1; k++) {
          if (k % DASH > 2 || w.again[k] || w.again[k + 1]) continue
          const p0 = put(BX[k] + NX[k] * half, Math.max(near, BT[k] + NT[k] * half)), p1 = put(BX[k + 1] + NX[k + 1] * half, Math.max(near, BT[k + 1] + NT[k + 1] * half))
          const p2 = put(BX[k + 1] - NX[k + 1] * half, Math.max(near, BT[k + 1] - NT[k + 1] * half)), p3 = put(BX[k] - NX[k] * half, Math.max(near, BT[k] - NT[k] * half))
          ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1])
        }
      }
      ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.fill()
    }

    // ---- the stops in sight: a ring on the road, a side street to each hologram's place, and a pad of light there ----
    w.stops.forEach((s, k) => {
      const on = o.stopsOn[k]
      if (on < 0.01) return
      const tone = w.groups[s.area].tone, glow = mix(tone, [255, 255, 255], 0.4)
      const X = gx(s.x, s.y), T = gt(s.x, s.y)
      ctx.globalAlpha = road * on
      for (const spot of s.spots) {
        const Xs = gx(spot.x, spot.y), Ts = gt(spot.x, spot.y)
        if (T > near && Ts > near) {
          const p = put(X, T), q = put(Xs, Ts)
          ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1])
          ctx.strokeStyle = rgba(tone, 0.9); ctx.lineWidth = 2.5 * w.thin; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([])
        }
        const r = w.hw * 0.2
        ctx.beginPath(); disc(Xs, Ts, r); ctx.fillStyle = rgba(GLASS, 0.82); ctx.fill()
        ctx.fillStyle = rgba(tone, 0.24); ctx.fill()
        ctx.strokeStyle = rgba(glow, 1); ctx.lineWidth = 2; ctx.stroke()
        ctx.beginPath(); disc(Xs, Ts, r * 0.62); disc(Xs, Ts, r * 0.3); ctx.strokeStyle = rgba(tone, 0.6); ctx.lineWidth = 1; ctx.stroke()
      }
      ctx.beginPath(); disc(X, T, 13.5 * w.thin); ctx.fillStyle = '#fff'; ctx.fill()
      ctx.beginPath(); disc(X, T, 10 * w.thin); ctx.fillStyle = rgba(GLASS, 1); ctx.fill()
      ctx.beginPath(); disc(X, T, 5 * w.thin); ctx.fillStyle = rgba(glow, 1); ctx.fill()
    })
  }
  ctx.globalAlpha = 1
}

// What moves while we stand still: lights running up the road ahead of us, rings spreading from the
// holograms' pads, and the marker that shows where we are. o: { arc, lit, stopsOn }, now: ms.
export function drawFx(ctx, w, v, o, now) {
  const { hx, d, oy, vh, ct, st, ch, sh, a } = v
  ctx.clearRect(0, 0, w.vw, w.vh)
  if (o.lit < 0.01) return
  const near = -0.05 * vh
  const gx = (x, y) => -(x - v.cx) * v.sx * sh + (y - v.cy) * v.sy * ch
  const gt = (x, y) => a + (x - v.cx) * v.sx * ch + (y - v.cy) * v.sy * sh
  const put = (X, T) => { const f = d / (d + T * st); return [hx + X * f, oy + (vh - T * ct - oy) * f, f] }
  const disc = (X, T, r) => {
    if (T < near) return
    const [x, y, f] = put(X, T)
    ctx.moveTo(x + r * f, y); ctx.ellipse(x, y, r * f, Math.abs(r * f * (ct + ((y - oy) * st) / d)), 0, 0, Math.PI * 2)
  }
  const zoom = Math.max(v.sx, v.sy)
  const size = w.thin * (0.55 + 0.45 * smooth((zoom - 0.2) / 0.6)) // smaller while we are high above the map

  // lights on the road
  const span = 9 * w.lat
  for (let k = 0; k < LIGHTS; k++) {
    const part = ((now * 0.00011 + k / LIGHTS) % 1 + 1) % 1
    const f = (o.arc - 0.6 * w.lat + part * span) / STEP
    if (f < 0 || f > w.n - 2) continue
    const i = Math.floor(f), t = f - i
    const x = w.PX[i] + (w.PX[i + 1] - w.PX[i]) * t, y = w.PY[i] + (w.PY[i + 1] - w.PY[i]) * t
    const X = gx(x, y), T = gt(x, y)
    if (T < near || T > FAR * vh) continue
    ctx.globalAlpha = o.lit * Math.sin(Math.PI * part) * smooth((zoom - 0.3) / 0.4)
    ctx.beginPath(); disc(X, T, 11 * size); ctx.fillStyle = 'rgba(150,225,255,0.42)'; ctx.fill()
    ctx.beginPath(); disc(X, T, 3.6 * size); ctx.fillStyle = '#fff'; ctx.fill()
  }
  // a ring spreading from each pad in sight
  w.stops.forEach((s, k) => {
    const on = o.stopsOn[k]
    if (on < 0.05) return
    const glow = mix(w.groups[s.area].tone, [255, 255, 255], 0.4)
    s.spots.forEach((spot, q) => {
      const part = ((now / 2800 + q * 0.41 + k * 0.17) % 1 + 1) % 1
      ctx.globalAlpha = o.lit * on * (1 - part) * 0.8
      ctx.beginPath(); disc(gx(spot.x, spot.y), gt(spot.x, spot.y), w.hw * 0.2 * (1 + part * 0.55))
      ctx.strokeStyle = rgba(glow, 1); ctx.lineWidth = 2; ctx.stroke()
    })
  })
  // the marker: an arrow-head on the road, pointing the way it is going, in a ring of light
  const X = gx(v.px, v.py), T = gt(v.px, v.py)
  if (T > near) {
    const j = Math.min(w.n - 1, v.i + 4), b = Math.max(0, v.i - 2)
    let fx = gx(w.PX[j], w.PY[j]) - gx(w.PX[b], w.PY[b]), ft = gt(w.PX[j], w.PY[j]) - gt(w.PX[b], w.PY[b])
    const len = Math.hypot(fx, ft) || 1
    fx /= len; ft /= len
    const tone = o.tint || PLAIN, r = 15 * size
    const beat = ((now / 1900) % 1 + 1) % 1
    ctx.globalAlpha = o.lit * (1 - beat) * 0.7
    ctx.beginPath(); disc(X, T, r * (1.7 + beat * 1.9)); ctx.strokeStyle = rgba(mix(tone, [255, 255, 255], 0.5), 1); ctx.lineWidth = 2; ctx.stroke()
    ctx.globalAlpha = o.lit
    ctx.beginPath(); disc(X, T, r * 1.7); ctx.fillStyle = rgba(GLASS, 0.78); ctx.fill()
    ctx.fillStyle = rgba(tone, 0.3); ctx.fill()
    ctx.strokeStyle = rgba(mix(tone, [255, 255, 255], 0.6), 1); ctx.lineWidth = 2.2; ctx.stroke()
    const pt = (along, across) => put(X + fx * along + ft * across, T + ft * along - fx * across)
    const tip = pt(r * 1.2, 0), left = pt(-r * 0.82, -r * 0.84), notch = pt(-r * 0.32, 0), right = pt(-r * 0.82, r * 0.84)
    ctx.beginPath(); ctx.moveTo(tip[0], tip[1]); ctx.lineTo(left[0], left[1]); ctx.lineTo(notch[0], notch[1]); ctx.lineTo(right[0], right[1]); ctx.closePath()
    ctx.shadowColor = rgba(mix(tone, [255, 255, 255], 0.3), 1); ctx.shadowBlur = 14
    ctx.fillStyle = '#fff'; ctx.fill()
    ctx.shadowBlur = 0
  }
  ctx.globalAlpha = 1
}

export { STEP, tintAt, smooth }
