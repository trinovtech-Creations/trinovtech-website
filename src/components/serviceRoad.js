// The road of the Services map: one road that writes "service view map" in
// running (joined, leaning) small letters, and the five landmarks that stand
// on it. Used by the Services slide on the home page.
//
// There are two layouts of the same writing:
//   line    the three words on one line, on a 1600 x 720 drawing (wide screens)
//   stack   "service" on one line and "view map" on the next, on a 720 x 1200
//           drawing (tall screens: phones, tablets held upright). The road
//           runs back from the end of the first line to the start of the second.
// Everything is in the units of the layout's drawing.

// The letters are written upright in their own units (top of a small letter
// 160, the e's bar 290, baseline 400, x from the letter's own left), then
// scaled, moved to their place in the phrase and leaned.
//
// The phrase, one letter after the other: [letter, how far its origin is from
// the previous letter's, its strokes]. The road is one line, as in handwriting,
// so it runs back over some stretches (down a stem it came up, back along an
// arm that ends): a stroke is [path, dashed], dashed = false where the road
// has been before, so the centre line is drawn only once. In a stroke, `Y1`,
// `Y2` and `Y3` stand for the three heights of the p's tail (below the line).
const E = 'L 85 290 C 115 290 130 265 130 235 C 130 190 100 160 65 160 C 28 160 0 195 0 280 C 0 350 30 404 75 404'
// v: in along the baseline to its point, up the left arm and back, up the right arm, and a sagging bridge to the i
const V = [['L 65 400', false], ['L 0 165', true], ['L 65 400', false], ['L 130 165 C 143 212 197 222 225 165', true]]
const LETTERS = [
  // s: an S-bend. In along the baseline, round to the right, up the spine, over the top and away down to the e's bar
  ['s', 0, [
    ['C 75 404 125 385 125 340 C 125 290 5 275 5 225 C 5 185 30 160 68 160', true],
    ['C 105 160 135 185 160 235 C 172 262 185 290 215 290', true],
  ]],
  // e: its bar comes in from the left, then up the right side, over the top, down the left side and round the bottom
  ['e', 235, [[E, true], ['L 215 404', true]]], // and on along the baseline to the r's foot
  // r: up the stem from its foot, out along the arm to its end, back, down the stem
  ['r', 215, [
    ['L 0 235 C 0 190 22 160 52 160 C 72 160 88 165 96 178', true],
    ['C 88 165 72 160 52 160 C 22 160 0 190 0 235 L 0 404', false],
    ['L 270 404', true], // along the baseline to the v's point
  ]],
  ['v', 205, V],
  // i: down the stem, and a valley into the c
  ['i', 225, [['L 0 330 C 0 392 35 406 60 400 C 95 390 115 345 115 288', true]]],
  // c: up over the top to the hook, back, down the left side, round the bottom and up to the e's bar
  ['c', 115, [
    ['C 0 225 30 162 72 162 C 100 162 124 172 133 198', true],
    ['C 124 172 100 162 72 162 C 30 162 0 225 0 288', false],
    ['C 0 350 30 404 72 404 C 115 404 142 378 164 335 C 178 308 190 290 215 290', true],
  ]],
  ['e', 225, [[E, true], ['GAP', true]]], // the gap between the words (see the layouts)
  ['v', 330, V],
  // i: down the stem, a valley, and up to the e's bar
  ['i', 225, [['L 0 330 C 0 385 22 404 45 404 C 75 404 60 290 100 290', true]]],
  ['e', 115, [[E, true], ['L 275 404', true]]], // along the baseline to the w's first point
  // w: left arm and back, up to the middle peak, down to the second point, right arm and back, then the gap between the words
  ['w', 215, [
    ['L 60 400', false],
    ['L 0 165', true],
    ['L 60 400', false],
    ['L 115 180 L 170 400 L 230 165', true],
    ['L 170 400', false],
    ['L 420 404', true],
  ]],
  // m: up the first stem and over a hump, down, back up and over the next hump, then a valley into the a
  ['m', 420, [
    ['L 0 245 C 0 195 30 160 65 160 C 100 160 120 195 120 245 L 120 400', true],
    ['L 120 245', false],
    ['C 120 195 150 160 185 160 C 220 160 240 195 240 245 L 240 330 C 240 392 270 406 300 396 C 335 384 355 345 355 288', true],
  ]],
  // a: round the bowl, over the top again and down the stem, then a valley into the p
  ['a', 355, [
    ['C 0 225 33 174 75 174', true],
    ['C 117 174 150 225 150 288 C 150 351 117 402 75 402 C 33 402 0 351 0 288', true],
    ['C 0 225 33 174 75 174', false],
    ['C 108 174 140 172 153 162 L 153 335 C 153 392 180 408 215 404 C 258 398 283 380 283 335 L 283 160', true],
  ]],
  // p: round the bowl and back to the stem, down the tail below the line, round to the bottom and out to Launch
  ['p', 283, [
    ['C 55 150 165 190 165 288 C 165 355 125 402 82 402 C 48 402 18 392 0 372', true],
    ['L 0 Y1 C 0 Y2 150 Y3 420 Y3 L 2400 Y3', true],
  ]],
]
const WORD_2 = 7 // the first letter of "view"

const r1 = (n) => Math.round(n * 10) / 10

// One layout of the writing.
//   W, H     the drawing
//   SX, SY   letter units to drawing units, across and up
//   SLANT    the lean of the writing: x moves right by this much per unit above the baseline
//   rows     the lines of writing: where each starts (x0) and its baseline (base)
//   tail     the three heights of the p's tail, in drawing units below its baseline
//   pin      how far below the baseline the last landmark stands, beside the tail
function build({ W, H, SX, SY, SLANT, rows, tail, pin }) {
  const two = rows.length > 1
  // a point of a letter (its origin `ox` along its row, x and y in letter units) on the drawing
  const place = (row, ox, x, y) => {
    const { x0, base } = rows[row]
    const fy = r1(base - (400 - y) * SY)
    return [r1(x0 + (ox + x) * SX + (base - fy) * SLANT), fy]
  }
  const unY = (d) => Math.round(400 + d / SY) // a depth below the baseline on the drawing, as a height in letter units

  const origins = {} // each letter's row and origin, by name ('e' is the first e, 'e2' the second, and so on)
  const strokes = [] // { d, from, dashed }, on the drawing
  let ox = 0
  let at = place(0, 0, 20, 404) // where the s starts
  const start = at
  const seen = {}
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
        const mid = r1(b0 + (b1 - b0) * 0.3)
        const xr = W - 96, xl = rows[1].x0 - 62
        const end = place(1, 0, -40, 404)
        const reach = (mid - b0) * 0.7, deep = (end[1] - mid) * 0.25
        strokes.push({
          d: `L ${xr} ${y} C ${r1(xr + reach)} ${y} ${r1(xr + reach)} ${mid} ${xr} ${mid} L ${xl} ${mid} C ${r1(xl - deep)} ${mid} ${r1(xl - deep)} ${end[1]} ${xl} ${end[1]} L ${end.join(' ')}`,
          from: at, dashed,
        })
        at = end
        continue
      }
      const src = text === 'GAP' ? 'L 395 404' // one line: along the baseline to the v's point
        : text.replace(/Y(\d)/g, (_, n) => unY(tail[n - 1]))
      const d = src.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => place(row, here, +x, +y).join(' '))
      const n = src.match(/-?\d+(?:\.\d+)?/g).map(Number)
      strokes.push({ d, from: at, dashed })
      at = place(row, here, n[n.length - 2], n[n.length - 1])
    }
  })
  // The way in ("Your idea"): from the left edge up to the baseline and into the s.
  const lead = two
    ? `M 0 ${r1(start[1] + 74)} C ${r1(start[0] * 0.55)} ${r1(start[1] + 74)} ${r1(start[0] * 0.45)} ${start[1]} ${start.join(' ')}`
    : `M 0 640 L 14 640 C 62 640 44 ${start[1]} ${start.join(' ')}`
  const road = [lead, ...strokes.map((s) => s.d)].join(' ')
  // The dashed centre line: the same road with each stretch only once.
  const line = [lead, ...strokes.map((s, i) => (s.dashed ? (i && !strokes[i - 1].dashed ? `M ${s.from.join(' ')} ` : '') + s.d : ''))].filter(Boolean).join(' ')
  // The dots of the two i's: [x, y, how far through the phrase the i comes (0 to 1)],
  // so that each dot can appear as the road reaches its letter.
  const dots = LETTERS.flatMap(([name], k) => (name === 'i' ? [k] : [])).map((k, n) => [...place(...origins[n ? `i${n + 1}` : 'i'], 0, 100), (k + 0.5) / LETTERS.length])
  // The areas' landmarks: where they meet the road and which side of it the
  // building stands on. Product, IoT, Software and Cloud stand on top of the
  // writing (on the s, the c, the e of "view" and the m); AI & Data stands
  // beside the p's tail, on the way out.
  const on = (letter, x, y) => { const [px, py] = place(...origins[letter], x, y); return { x: px, y: py } }
  const pins = [
    { c: 'Product Engineering', k: 'prod', ...on('s', 68, 160), side: 'top' },
    { c: 'IoT & Embedded Engineering', k: 'iot', ...on('c', 72, 162), side: 'top' },
    { c: 'Software Engineering', k: 'sw', ...on('e3', 65, 160), side: 'top' },
    { c: 'Cloud & DevOps', k: 'cloud', ...on('m', 185, 160), side: 'top' },
    { c: 'AI & Data Intelligence', k: 'ai', ...on('p', 0, unY(pin)), side: 'left' },
  ]
  return {
    kind: two ? 'stack' : 'line', W, H, unit: [SX, SY], road, line, lead, dots, pins,
    // where the labels at the two ends go: [x, y] of the road there
    ends: { start: [0, two ? r1(start[1] + 74) : 640], finish: [W, r1(rows[rows.length - 1].base + tail[2])] },
  }
}

export const ROADS = {
  line: build({ W: 1600, H: 720, SX: 0.41, SY: 0.62, SLANT: 0.22, rows: [{ x0: 122, base: 400 }], tail: [160, 222, 240], pin: 130 }),
  stack: build({ W: 720, H: 1200, SX: 0.31, SY: 0.5, SLANT: 0.22, rows: [{ x0: 58, base: 330 }, { x0: 132, base: 760 }], tail: [120, 168, 186], pin: 96 }),
}

// The wide layout, by its old names.
export const VB_W = ROADS.line.W
export const VB_H = ROADS.line.H
export const ROAD = ROADS.line.road
export const LINE = ROADS.line.line
export const DOTS = ROADS.line.dots
export const PINS = ROADS.line.pins
