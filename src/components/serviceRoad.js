// The road of the Services map: one road that writes "road map" in running
// (joined, leaning) small letters, and the five landmarks that stand on it.
// Used by the Services slide on the home page.
//
// There are two layouts of the same writing:
//   line    the two words on one line, on a 1600 x 720 drawing (wide screens)
//   stack   "road" on one line and "map" on the next, on a 720 x 1200 drawing
//           (tall screens: phones, tablets held upright). The road runs back
//           from the end of the first line to the start of the second.
// Everything is in the units of the layout's drawing.

// The letters are written upright in their own units (top of a small letter
// 160, top of the d's stem 30, baseline 404, x from the letter's own left),
// then scaled, moved to their place in the phrase and leaned.
//
// The phrase, one letter after the other: [letter, how far its origin is from
// the previous letter's, its strokes]. The road is one line, as in handwriting,
// so it runs back over some stretches (down a stem it came up, back along an
// arm that ends): a stroke is [path, dashed], dashed = false where the road
// has been before, so the centre line is drawn only once. In a stroke, `Y1`,
// `Y2` and `Y3` stand for the three heights of the p's tail (below the line),
// and `GAP` for the way from the first word to the second (see the layouts).
//
// The round of the a and the d (150 wide), from the middle of its left side:
const UP = 'C 0 225 33 174 75 174' // up the left side to the top
const ROUND = 'C 117 174 150 225 150 288 C 150 351 117 402 75 402 C 33 402 0 351 0 288' // over the top, down the right side, round the bottom and back
const START = [0, 404] // where the road starts: the foot of the r
const LETTERS = [
  // r: up the stem from its foot, out along the arm to its end, back, down the stem, and along the baseline to the o
  ['r', 0, [
    ['L 0 235 C 0 190 22 160 52 160 C 72 160 88 165 96 178', true],
    ['C 88 165 72 160 52 160 C 22 160 0 190 0 235 L 0 404', false],
    ['L 215 404', true],
  ]],
  // o: a loop. In along the baseline at its bottom, up the right side, over the top, down the left side,
  // and out along the baseline again, into a valley that rises to the a
  ['o', 140, [
    ['C 117 404 150 351 150 288 C 150 225 117 174 75 174 C 33 174 0 225 0 288 C 0 351 33 404 75 404', true],
    ['C 150 404 225 380 225 288', true],
  ]],
  // a: round the bowl, over the top again and down the stem, then a valley into the d
  ['a', 225, [
    [UP, true],
    [ROUND, true],
    [UP, false],
    ['C 108 174 140 172 153 162 L 153 330 C 153 392 183 406 213 396 C 248 384 268 345 268 288', true],
  ]],
  // d: round the bowl, over the top again and up the tall stem to its end, back, down to the baseline and out
  ['d', 268, [
    [UP, true],
    [ROUND, true],
    [UP, false],
    ['C 108 174 153 186 153 140 L 153 30', true],
    ['L 153 140', false],
    ['L 153 340 C 153 386 176 404 215 404', true],
    ['GAP', true],
  ]],
  // m: in along the baseline to its foot, up the first stem and over a hump, down, back up and over the
  // next hump, then a valley into the a
  ['m', 420, [
    ['L 0 404 L 0 245 C 0 195 30 160 65 160 C 100 160 120 195 120 245 L 120 400', true],
    ['L 120 245', false],
    ['C 120 195 150 160 185 160 C 220 160 240 195 240 245 L 240 330 C 240 392 270 406 300 396 C 335 384 355 345 355 288', true],
  ]],
  // a: as the first one, with a valley that rises to the top of the p's stem
  ['a', 355, [
    [UP, true],
    [ROUND, true],
    [UP, false],
    ['C 108 174 140 172 153 162 L 153 335 C 153 392 180 408 215 404 C 258 398 283 380 283 335 L 283 160', true],
  ]],
  // p: round the bowl and back to the stem, down the tail below the line, round to the bottom and out to Launch
  ['p', 283, [
    ['C 55 150 165 190 165 288 C 165 355 125 402 82 402 C 48 402 18 392 0 372', true],
    ['L 0 Y1 C 0 Y2 150 Y3 420 Y3 L 2400 Y3', true],
  ]],
]
const WORD_2 = 4 // the first letter of "map"
const LEAD_IN = 40 // the second word is reached along the baseline, from this far left of its first letter

const r1 = (n) => Math.round(n * 10) / 10

// One layout of the writing.
//   W, H     the drawing
//   SX, SY   letter units to drawing units, across and up
//   SLANT    the lean of the writing: x moves right by this much per unit above the baseline
//   rows     the lines of writing: where each starts (x0) and its baseline (base)
//   tail     the three heights of the p's tail, in drawing units below its baseline
//   pin      how far below the baseline the last landmark stands, beside the tail
//   spots    where the other four landmarks stand (see TOPS)
function build({ W, H, SX, SY, SLANT, rows, tail, pin, spots }) {
  const two = rows.length > 1
  // a point of a letter (its origin `ox` along its row, x and y in letter units) on the drawing
  const place = (row, ox, x, y) => {
    const { x0, base } = rows[row]
    const fy = r1(base - (400 - y) * SY)
    return [r1(x0 + (ox + x) * SX + (base - fy) * SLANT), fy]
  }
  const unY = (d) => Math.round(400 + d / SY) // a depth below the baseline on the drawing, as a height in letter units

  const origins = {} // each letter's row and origin, by name ('a' is the first a, 'a2' the second)
  const strokes = [] // { d, from, dashed }, on the drawing
  let ox = 0
  let at = place(0, 0, ...START) // where the road proper starts
  const start = at
  const seen = {}
  let back = null // two lines: the straight stretch of the way back between them
  LETTERS.forEach(([name, step, parts], k) => {
    const row = two && k >= WORD_2 ? 1 : 0
    ox = two && k === WORD_2 ? 0 : ox + step
    seen[name] = (seen[name] || 0) + 1
    origins[seen[name] > 1 ? name + seen[name] : name] = [row, ox]
    for (const [text, dashed] of parts) {
      const here = ox
      if (text === 'GAP' && two) {
        // The way from the end of the first line to the start of the second: on to the right, round
        // and back to the left between the two lines, round again and in along the second baseline.
        const y = at[1]
        const b0 = rows[0].base, b1 = rows[1].base
        const mid = r1(b0 + (b1 - b0) * 0.36)
        const xr = W - 96, xl = rows[1].x0 - 62
        const end = place(1, 0, -LEAD_IN, 404)
        const reach = (mid - b0) * 0.7, deep = (end[1] - mid) * 0.25
        back = { xl, xr, y: mid }
        strokes.push({
          d: `L ${xr} ${y} C ${r1(xr + reach)} ${y} ${r1(xr + reach)} ${mid} ${xr} ${mid} L ${xl} ${mid} C ${r1(xl - deep)} ${mid} ${r1(xl - deep)} ${end[1]} ${xl} ${end[1]} L ${end.join(' ')}`,
          from: at, dashed,
        })
        at = end
        continue
      }
      const src = text === 'GAP' ? `L ${LETTERS[k + 1][1] - LEAD_IN} 404` // one line: on along the baseline to the next word
        : text.replace(/Y(\d)/g, (_, n) => unY(tail[n - 1]))
      const d = src.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => place(row, here, +x, +y).join(' '))
      const n = src.match(/-?\d+(?:\.\d+)?/g).map(Number)
      strokes.push({ d, from: at, dashed })
      at = place(row, here, n[n.length - 2], n[n.length - 1])
    }
  })
  // The way in ("Your idea"): from the left edge up to the baseline and along it to the foot of the r.
  const lead = two
    ? `M 0 ${r1(start[1] + 74)} C ${r1(start[0] * 0.55)} ${r1(start[1] + 74)} ${r1(start[0] * 0.45)} ${start[1]} ${start.join(' ')}`
    : `M 0 640 L 14 640 C 62 640 44 ${start[1]} ${start.join(' ')}`
  const road = [lead, ...strokes.map((s) => s.d)].join(' ')
  // The dashed centre line: the same road with each stretch only once.
  const line = [lead, ...strokes.map((s, i) => (s.dashed ? (i && !strokes[i - 1].dashed ? `M ${s.from.join(' ')} ` : '') + s.d : ''))].filter(Boolean).join(' ')
  // The areas' landmarks: where they meet the road and which side of it the
  // building stands on. Product, IoT, Software and Cloud stand on top of the
  // writing, with their name to the right ('top') or, near the right edge of
  // a narrow map, to the left ('topl'); AI & Data stands beside the p's tail,
  // on the way out.
  const on = ([letter, x, y, side = 'top']) => {
    if (letter === 'back') return { x: r1(back.xl + (back.xr - back.xl) * x), y: back.y, side } // on the way back between the lines, x of the way along it from the left
    const [px, py] = place(...origins[letter], x, y)
    return { x: px, y: py, side }
  }
  const pins = [
    { c: 'Product Engineering', k: 'prod', ...on(spots.prod) },
    { c: 'IoT & Embedded Engineering', k: 'iot', ...on(spots.iot) },
    { c: 'Software Engineering', k: 'sw', ...on(spots.sw) },
    { c: 'Cloud & DevOps', k: 'cloud', ...on(spots.cloud) },
    { c: 'AI & Data Intelligence', k: 'ai', ...on(['p', 0, unY(pin), 'left']) },
  ]
  return {
    kind: two ? 'stack' : 'line', W, H, unit: [SX, SY], road, line, lead, dots: [], pins,
    // where the labels at the two ends go: [x, y] of the road there
    ends: { start: [0, two ? r1(start[1] + 74) : 640], finish: [W, r1(rows[rows.length - 1].base + tail[2])] },
  }
}

// Places on top of the writing where a landmark can stand: [letter, x, y] in the letter's units
// ('a2' is the second a). The top of the d's tall stem is one of them: a tower on a hill.
const TOPS = { r: ['r', 52, 160], a: ['a', 75, 174], d: ['d', 153, 30], m2: ['m', 185, 160] }

export const ROADS = {
  line: build({
    W: 1600, H: 720, SX: 0.727, SY: 0.62, SLANT: 0.22, rows: [{ x0: 122, base: 400 }], tail: [160, 222, 240], pin: 130,
    spots: { prod: TOPS.r, iot: TOPS.a, sw: TOPS.d, cloud: TOPS.m2 },
  }),
  stack: build({
    W: 720, H: 1200, SX: 0.66, SY: 0.6, SLANT: 0.22, rows: [{ x0: 58, base: 330 }, { x0: 132, base: 760 }], tail: [120, 168, 186], pin: 96,
    // two landmarks on the first line (the one on the d has its name on its left, inside the map), one on the
    // way back between the lines, one on the second line
    spots: { prod: TOPS.r, iot: [...TOPS.d, 'topl'], sw: ['back', 0.42, 0], cloud: TOPS.m2 },
  }),
}

// The wide layout, by its old names.
export const VB_W = ROADS.line.W
export const VB_H = ROADS.line.H
export const ROAD = ROADS.line.road
export const LINE = ROADS.line.line
export const DOTS = ROADS.line.dots
export const PINS = ROADS.line.pins
