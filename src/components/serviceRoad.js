// The road of the Services map: one road that writes "service view map" in
// running (joined, leaning) small letters, and the five landmarks that stand
// on it. Used by the Services slide on the home page. Everything is in the
// units of a 1600 x 720 drawing.
export const VB_W = 1600
export const VB_H = 720
const BASE = 400 // the letters' baseline on the drawing
const SLANT = 0.22 // the lean of the writing: x moves right by this much per unit above the baseline
export const leanX = (x, y) => Math.round((x + (BASE - y) * SLANT) * 10) / 10

// The letters are written upright in their own units (top of a small letter
// 160, the e's bar 290, baseline 400, x from the letter's own left), then
// scaled, moved to their place in the phrase and leaned.
const SX = 0.41 // letter units to drawing units, across
const SY = 0.62 // and up
const X0 = 122 // where the writing starts on the drawing
const place = (ox, x, y) => {
  const fy = Math.round((BASE - (400 - y) * SY) * 10) / 10
  return [leanX(X0 + (ox + x) * SX, fy), fy]
}
const unY = (fy) => Math.round(400 + (fy - BASE) / SY) // a height on the drawing, in letter units

// The phrase, one letter after the other: [letter, how far its origin is from
// the previous letter's, its strokes]. The road is one line, as in handwriting,
// so it runs back over some stretches (down a stem it came up, back along an
// arm that ends): a stroke is [path, dashed], dashed = false where the road
// has been before, so the centre line is drawn only once.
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
  ['e', 225, [[E, true], ['L 395 404', true]]], // the gap between the words: along the baseline to the v's point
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
    [`L 0 ${unY(560)} C 0 ${unY(622)} 150 ${unY(640)} 420 ${unY(640)} L 2400 ${unY(640)}`, true],
  ]],
]

// Put the letters on the drawing.
const origins = {} // each letter's origin, by name ('e' is the first e, 'e2' the second, and so on)
const strokes = [] // { d, from, dashed }, on the drawing
{
  let ox = 0
  let at = place(0, 20, 404) // where the s starts
  const seen = {}
  for (const [name, step, parts] of LETTERS) {
    ox += step
    seen[name] = (seen[name] || 0) + 1
    origins[seen[name] > 1 ? name + seen[name] : name] = ox
    for (const [src, dashed] of parts) {
      const here = ox
      const d = src.replace(/(-?\d+(?:\.\d+)?)\s+(-?\d+(?:\.\d+)?)/g, (_, x, y) => place(here, +x, +y).join(' '))
      const n = src.match(/-?\d+(?:\.\d+)?/g).map(Number)
      strokes.push({ d, from: at, dashed })
      at = place(here, n[n.length - 2], n[n.length - 1])
    }
  }
}
// The way in: from the left edge at the bottom ("Your idea") up to the baseline and into the s.
const LEAD = `M 0 640 L 14 640 C 62 640 44 ${strokes[0].from[1]} ${strokes[0].from.join(' ')}`

export const ROAD = [LEAD, ...strokes.map((s) => s.d)].join(' ')
// The dashed centre line: the same road with each stretch only once.
export const LINE = [LEAD, ...strokes.map((s, i) => (s.dashed ? (i && !strokes[i - 1].dashed ? `M ${s.from.join(' ')} ` : '') + s.d : ''))].filter(Boolean).join(' ')
// The dots of the two i's: [x, y, how far through the phrase the i comes (0 to 1)],
// so that each dot can appear as the road reaches its letter.
export const DOTS = LETTERS.flatMap(([name], k) => (name === 'i' ? [k] : [])).map((k, n) => [...place(origins[n ? `i${n + 1}` : 'i'], 0, 100), (k + 0.5) / LETTERS.length])

// The areas' landmarks: where they meet the road and which side of it the
// building stands on. Product, IoT, Software and Cloud stand on top of the
// writing (on the s, the c, the e of "view" and the m); AI & Data stands
// beside the p's tail, on the way out.
const on = (letter, x, y) => { const [px, py] = place(origins[letter], x, y); return { x: px, y: py } }
export const PINS = [
  { c: 'Product Engineering', k: 'prod', ...on('s', 68, 160), side: 'top' },
  { c: 'IoT & Embedded Engineering', k: 'iot', ...on('c', 72, 162), side: 'top' },
  { c: 'Software Engineering', k: 'sw', ...on('e3', 65, 160), side: 'top' },
  { c: 'Cloud & DevOps', k: 'cloud', ...on('m', 185, 160), side: 'top' },
  { c: 'AI & Data Intelligence', k: 'ai', ...on('p', 0, unY(530)), side: 'left' },
]
