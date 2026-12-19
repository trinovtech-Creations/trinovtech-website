// Points along an SVG path, worked out here instead of asked from the browser.
//
// path.getPointAtLength() walks the path from its start on every call. The
// road of the Services map is long and is sampled thousands of times, which
// froze the page for seconds while it loaded (far longer on a phone). Here
// the path is turned into short straight pieces once, and every point after
// that is a look-up.
//
// Only what the road is drawn with is understood: absolute M, L and C.

const cache = new Map() // path data -> its straight pieces

function pieces(d) {
  let made = cache.get(d)
  if (made) return made
  const xs = [], ys = []
  const put = (x, y) => {
    const n = xs.length
    if (n && Math.abs(xs[n - 1] - x) < 1e-6 && Math.abs(ys[n - 1] - y) < 1e-6) return
    xs.push(x); ys.push(y)
  }
  const tokens = d.match(/[MLC]|-?\d*\.?\d+(?:e[-+]?\d+)?/gi) || []
  let cmd = '', x = 0, y = 0
  for (let i = 0; i < tokens.length;) {
    if (/[MLC]/i.test(tokens[i])) { cmd = tokens[i++].toUpperCase(); continue }
    if (cmd === 'C') {
      const [x1, y1, x2, y2, x3, y3] = tokens.slice(i, i + 6).map(Number)
      i += 6
      // enough steps that no piece is longer than about 1.5 units
      const rough = Math.hypot(x1 - x, y1 - y) + Math.hypot(x2 - x1, y2 - y1) + Math.hypot(x3 - x2, y3 - y2)
      const steps = Math.min(600, Math.max(8, Math.ceil(rough / 1.5)))
      for (let k = 1; k <= steps; k++) {
        const t = k / steps, u = 1 - t
        put(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x3, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y3)
      }
      x = x3; y = y3
    } else {
      // M and L: a point (the road is one line, so a move is only its start)
      x = Number(tokens[i]); y = Number(tokens[i + 1])
      i += 2
      put(x, y)
    }
  }
  const n = xs.length
  const X = Float64Array.from(xs), Y = Float64Array.from(ys), at = new Float64Array(n) // at: how far along the path each point is
  for (let k = 1; k < n; k++) at[k] = at[k - 1] + Math.hypot(X[k] - X[k - 1], Y[k] - Y[k - 1])
  made = { X, Y, at, n, total: n ? at[n - 1] : 0 }
  if (cache.size > 12) cache.clear()
  cache.set(d, made)
  return made
}

// The path's length, in its own units.
export function pathLength(d) {
  return pieces(d).total
}

// `count` + 1 points evenly along the path, from its start to its end: [[x, y], ...].
export function pathPoints(d, count) {
  const { X, Y, at, n, total } = pieces(d)
  const out = new Array(count + 1)
  if (!n) return out.fill([0, 0])
  for (let j = 0, k = 1; j <= count; j++) {
    const s = (total * j) / count
    while (k < n - 1 && at[k] < s) k++
    const span = at[k] - at[k - 1]
    const t = n > 1 && span > 0 ? Math.min(1, Math.max(0, (s - at[k - 1]) / span)) : 0
    const a = Math.max(0, k - 1)
    out[j] = [X[a] + (X[k] - X[a]) * t, Y[a] + (Y[k] - Y[a]) * t]
  }
  return out
}
