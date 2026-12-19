import { useEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Icon from './Icon.jsx'

// Canvas of tiny tech symbols (a chip, a cloud, code brackets and so on) that
// gather into one large tech symbol, hold it, then spin in a whirlpool and
// re-form as the next one. Stops drawing (no frames asked for at all) when it
// is off screen or in a hidden tab, and goes on from where it was after that.

// 'logo' is the company logo (public/logo.png); the rest are icon names.
const SHAPES = ['logo', 'chip', 'cloud', 'ai', 'robot', 'iot', 'logo', 'code', 'server', 'rocket', 'shield', 'globe']
const LOGO_SRC = '/logo.png'
const LOGO_HOLD = 5000 // the logo stays a little longer
const HOLD = 3600 // ms a symbol stays formed
const MORPH = 3600 // ms of spinning between two symbols
const TURNS = 2 // extra turns of the innermost water
const ARMS = 4 // spiral arms of the whirlpool
const SAMPLE = 320 // px the icon is rasterised at for sampling
// the tiny symbols everything is made of (icon names)
const SYMBOLS = ['chip', 'code', 'cloud', 'ai', 'bolt', 'gear', 'cube', 'braces', 'network', 'server', 'iot', 'terminal', 'layers', 'circuit', 'robot', 'globe']
const SYM = 48 // px a tiny symbol is rasterised at (it is drawn smaller)
const SPACE = 12.5 // px between two tiny symbols in a formed shape (10.5 on a phone)

// Rasterise an icon into a mask (1 = stroke); the symbols' places on it are picked later (spread).
function sampleIcon(name) {
  const svg = renderToStaticMarkup(<Icon name={name} size={SAMPLE} mono />)
    .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
  const img = new Image()
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
  return img.decode().then(() => {
    const c = document.createElement('canvas')
    c.width = c.height = SAMPLE
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0, SAMPLE, SAMPLE)
    const data = g.getImageData(0, 0, SAMPLE, SAMPLE).data
    const mask = new Uint8Array(SAMPLE * SAMPLE)
    let count = 0
    for (let i = 0; i < SAMPLE * SAMPLE; i++) if (data[i * 4 + 3] > 120) { mask[i] = 1; count++ }
    return { logo: false, aspect: 1, mask, W: SAMPLE, H: SAMPLE, count }
  })
}

// Read the logo image into a mask: 0 empty, 1 navy, 2 green (arrow and swirl).
// The symbols' places on it are picked later (spread), for the size it is shown at.
function sampleLogo() {
  const img = new Image()
  img.src = LOGO_SRC
  return img.decode().then(() => {
    const W = 640, H = Math.round((W * img.naturalHeight) / img.naturalWidth)
    const c = document.createElement('canvas')
    c.width = W; c.height = H
    const g = c.getContext('2d', { willReadFrequently: true })
    g.drawImage(img, 0, 0, W, H)
    const d = g.getImageData(0, 0, W, H).data
    const mask = new Uint8Array(W * H)
    let count = 0
    for (let i = 0; i < W * H; i++) {
      const k = i * 4
      const r = d[k], gr = d[k + 1], b = d[k + 2], a = d[k + 3]
      if (a < 140 || r + gr + b > 640) continue
      mask[i] = gr > r + 30 && gr > b - 10 ? 2 : 1
      count++
    }
    return { logo: true, aspect: H / W, mask, W, H, count }
  })
}

// The tiny symbols, each as an image (black lines: only their shape is used).
function loadSymbols() {
  return Promise.all(SYMBOLS.map((name) => {
    const svg = renderToStaticMarkup(<Icon name={name} size={SYM} mono />)
      .replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
      .replace('stroke-width="1.8"', 'stroke-width="2.3"') // bolder: they are shown very small
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    return img.decode().then(() => img)
  }))
}

// Points spread over a shape mask: at most `want` of them, and no closer
// together than `gap` (in the mask's px). The middle of each stroke is taken
// first, so a thin stroke becomes one unbroken chain of points along it.
function spread(L, want, gap) {
  const { W, H, mask } = L
  if (!L.order) {
    // how deep inside the shape each of its pixels lies (steps to the edge), by two sweeps
    const depth = new Uint16Array(W * H)
    for (let i = 0; i < W * H; i++) if (mask[i]) depth[i] = Math.min(i % W ? depth[i - 1] : 0, i >= W ? depth[i - W] : 0) + 1
    let deepest = 0
    for (let i = W * H - 1; i >= 0; i--) {
      if (!mask[i]) continue
      depth[i] = Math.min(depth[i], (i % W < W - 1 ? depth[i + 1] : 0) + 1, (i < W * (H - 1) ? depth[i + W] : 0) + 1)
      if (depth[i] > deepest) deepest = depth[i]
    }
    // the shape's pixels, deepest first
    const rows = Array.from({ length: deepest + 1 }, () => [])
    for (let i = 0; i < W * H; i++) if (mask[i]) rows[depth[i]].push(i)
    L.order = rows.reverse().flat()
  }
  for (;;) {
    const cell = gap, cols = Math.ceil(W / cell) + 1
    const taken = new Map() // by cell of a grid as wide as the gap: the points in it
    const pts = []
    for (const i of L.order) {
      const x = i % W, y = (i - x) / W
      const cx = Math.floor(x / cell), cy = Math.floor(y / cell)
      let free = true
      for (let dy = -1; dy <= 1 && free; dy++) {
        for (let dx = -1; dx <= 1 && free; dx++) {
          const list = taken.get((cy + dy) * cols + cx + dx)
          if (list) for (const q of list) if ((q[0] - x) ** 2 + (q[1] - y) ** 2 < gap * gap) { free = false; break }
        }
      }
      if (!free) continue
      const key = cy * cols + cx
      if (taken.has(key)) taken.get(key).push([x, y]); else taken.set(key, [[x, y]])
      pts.push([x / W - 0.5, (y - H / 2) / W, mask[i] === 2 ? 1 : 0])
    }
    if (pts.length <= want || gap > 60) {
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]]
      }
      return { pts, step: gap }
    }
    gap *= Math.max(1.03, Math.sqrt(pts.length / want))
  }
}

// All the tiny symbols side by side in one colour (each SYM px wide).
function atlas(imgs, color) {
  const c = document.createElement('canvas')
  c.width = SYM * imgs.length; c.height = SYM
  const g = c.getContext('2d')
  imgs.forEach((img, k) => g.drawImage(img, k * SYM, 0, SYM, SYM))
  g.globalCompositeOperation = 'source-in'
  g.fillStyle = color
  g.fillRect(0, 0, c.width, c.height)
  return c
}

const backOut = (t) => { const c = 1.5; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2) }
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

function cssColor(name, fallback) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return /^#[0-9a-f]{6}$/i.test(v) ? v : fallback
}

export default function ParticleMorph() {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, raf = 0, timer = 0, alive = true, inView = true, visible = true, sleptAt = 0
    let shapes = [], parts = [], symbols = [], sprites = null, theme = ''
    let shapeIdx = 0, phaseStart = 0, morphing = false

    const layout = () => {
      const r = canvas.getBoundingClientRect()
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    // Free band between the menu bar and the headline: every symbol forms there,
    // so nothing is drawn behind the words.
    const band = () => {
      const hero = document.querySelector('.hero-c__title')
      const top = 72 // below the pinned logo
      let bottom = h * 0.3
      if (hero) bottom = hero.getBoundingClientRect().top - canvas.getBoundingClientRect().top - 14
      return { top, size: Math.max(90, bottom - top) }
    }
    const geom = (pts) => {
      const { top, size } = band()
      const S = pts && pts.logo
        ? Math.min(w * 0.86, 720, (size * 0.9) / pts.aspect)
        : Math.min(w * 0.8, size * 1.15) // icons are square with a small margin
      return { cx: w / 2, cy: top + size / 2, S }
    }

    // Text areas: symbols passing behind them are almost hidden so the words stay clear.
    let textRects = []
    const measureText = () => {
      const c = canvas.getBoundingClientRect()
      textRects = [...document.querySelectorAll('.hero-c__title, .hero-c__sub')].map((el) => {
        const r = el.getBoundingClientRect()
        return [r.left - c.left - 18, r.top - c.top - 12, r.right - c.left + 18, r.bottom - c.top + 12]
      })
    }
    const behindText = (x, y) => textRects.some(([l, t, r, b]) => x > l && x < r && y > t && y < b)

    const loadSprites = () => {
      const t = document.documentElement.dataset.theme || 'light'
      if (t === theme && sprites) return
      theme = t
      const main = cssColor('--navy', '#163a5c')
      const acc = cssColor('--accent', '#1e7d5a')
      sprites = { main: atlas(symbols, main), acc: atlas(symbols, acc) }
    }

    const setTargets = (idx, fly) => {
      const shape = shapes[idx]
      const { cx, cy, S } = geom(shape)
      const bound = parts.filter((p) => !p.free)
      const grid = spread(shape, bound.length, ((w < 700 ? SPACE - 2 : SPACE) * shape.W) / S)
      const pts = grid.pts
      const dot = (grid.step * S) / shape.W // screen spacing between symbols
      bound.forEach((p, i) => {
        p.sx = p.x; p.sy = p.y
        p.landed = 0
        if (i >= pts.length) {
          // spare dots: park them softly around the symbol
          const a = Math.random() * Math.PI * 2, rr = S * (0.55 + Math.random() * 0.3)
          p.tx = cx + Math.cos(a) * rr; p.ty = cy + Math.sin(a) * rr * (shape.logo ? 0.45 : 0.9)
          p.green = false; p.spare = true; p.dot = 0
        } else {
          const [px, py, green] = pts[i]
          p.tx = cx + px * S; p.ty = cy + py * S
          p.green = shape.logo ? green === 1 : false
          p.spare = false; p.dot = dot
        }
        // landing order: the centre of the symbol forms first, then outwards
        p.lag = Math.min(1, Math.hypot(p.tx - cx, p.ty - cy) / (S * 0.55))
        p.tumble = (Math.random() - 0.5) * 9 // how far it has turned at the start of the way; it is upright when it lands
        // circular spinner: polar coordinates (px) around the screen centre.
        // Mid-way every dot sits on a full ring (even angles), rings fill the page
        // to the corners; inner rings turn faster, like a cyclone.
        const ocx = w / 2, ocy = h / 2
        p.rs = Math.hypot(p.x - ocx, p.y - ocy); p.as = Math.atan2(p.y - ocy, p.x - ocx)
        p.rt = Math.hypot(p.tx - ocx, p.ty - ocy); p.at = Math.atan2(p.ty - ocy, p.tx - ocx)
        const R0 = Math.hypot(w, h) / 2
        const ring = Math.sqrt(Math.random()) // even fill of the disc
        p.rc = fly ? R0 * (0.08 + 0.95 * ring) : p.rt
        // whirlpool: dots sit on spiral arms, and inner water turns faster than
        // outer water (whole turns, so each dot still lands on its target)
        const arm = Math.floor(Math.random() * ARMS)
        p.phi = (arm * Math.PI * 2) / ARMS + ring * Math.PI * 2.2 + (Math.random() - 0.5) * 0.45
        p.turns = fly ? Math.max(1, Math.round(1 + (TURNS + 1) * (1 - ring))) : 0
      })
    }

    const init = () => {
      layout()
      loadSprites()
      const n = w < 700 ? 300 : 640
      parts = Array.from({ length: n }, (_, i) => ({
        // bound dots start just outside the left and right edges; free ones anywhere
        x: i % 6 === 0 ? Math.random() * w : (i % 2 ? -20 - Math.random() * 80 : w + 20 + Math.random() * 80),
        y: Math.random() * h,
        free: i % 6 === 0, // some drift freely around the screen
        vx: (Math.random() - 0.5) * 0.15, vy: -0.05 - Math.random() * 0.15,
        r: 0.9 + Math.random() * 1.3,
        ph: Math.random() * Math.PI * 2,
        acc: Math.random() < 0.16,
        sym: Math.floor(Math.random() * SYMBOLS.length), // which tiny symbol it is
        spin: (Math.random() - 0.5) * 0.0012, // a free one turns slowly as it drifts
      }))
      measureText()
      setTargets(0, true)
      morphing = true
      phaseStart = performance.now()
    }

    const wake = () => { timer = 0; if (alive && !raf) raf = requestAnimationFrame(frame) }
    const frame = (now) => {
      raf = 0
      if (!alive) return
      if (!visible) { sleptAt = now; return } // asleep: watch() wakes it
      if (sleptAt) { phaseStart += now - sleptAt; sleptAt = 0 } // the time asleep does not count
      const el = now - phaseStart
      if (morphing && el > MORPH) { morphing = false; phaseStart = now }
      else if (!morphing && el > (shapes[shapeIdx].logo ? LOGO_HOLD : HOLD) && !reduce) {
        shapeIdx = (shapeIdx + 1) % shapes.length
        loadSprites()
        measureText()
        setTargets(shapeIdx, true)
        morphing = true; phaseStart = now
      }
      const e = morphing ? Math.min(1, el / MORPH) : 1 // eased per use below
      // While a symbol stands formed, only the free ones drift, and slowly: about twenty pictures a second
      // are enough (the first half second is drawn in full: the last symbols land and flash then). The next
      // picture is then asked for after a pause, not on every frame: a page that asks for every frame makes
      // the browser work through all its other animations on the main thread each time as well.
      const slow = !morphing && el > 600 ? 3 : 1
      if (slow > 1) timer = setTimeout(wake, 34)
      else raf = requestAnimationFrame(frame)

      if (morphing) {
        // flowing trails while the whirlpool spins; they clear up as the symbol completes
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = `rgba(0,0,0,${0.22 + 0.6 * Math.max(0, (e - 0.7) / 0.3)})`
        ctx.fillRect(0, 0, w, h)
        ctx.globalCompositeOperation = 'source-over'
      } else ctx.clearRect(0, 0, w, h)
      for (const p of parts) {
        let x, y
        let formed = !morphing
        if (p.free) {
          p.x += p.vx * slow; p.y += p.vy * slow
          if (morphing) {
            // free dots circle the centre with the spinner (strongest mid-way)
            const k = Math.sin(Math.PI * Math.min(1, el / MORPH)) * 0.03
            const ox = p.x - w / 2, oy = p.y - h / 2
            const c = Math.cos(k), sn = Math.sin(k)
            p.x = w / 2 + ox * c - oy * sn
            p.y = h / 2 + ox * sn + oy * c
          }
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w }
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10
          x = p.x; y = p.y
        } else {
          // each dot has its own finish time: centre dots land first, edges last
          const t = morphing ? Math.min(1, e / (0.7 + 0.3 * p.lag)) : 1
          if (t < 1) {
            // spin out onto the rings, turn, then wind back into the symbol
            const shortest = (from, to) => { let d = (to - from) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d }
            const rot = Math.PI * 2 * p.turns * ease(t) // ring spin (whole turns, so it ends where it started)
            let off, r
            if (t < 0.5) {
              const k = ease(t * 2)
              off = p.as + shortest(p.as, p.phi) * k
              r = p.rs + (p.rc - p.rs) * k
            } else {
              const k = (t - 0.5) * 2
              off = p.phi + shortest(p.phi, p.at) * ease(k)
              r = p.rc + (p.rt - p.rc) * backOut(k) // slight overshoot, then settle
            }
            const a = off + rot
            x = w / 2 + Math.cos(a) * r
            y = h / 2 + Math.sin(a) * r
          } else {
            x = p.tx; y = p.ty; formed = true
            if (!p.landed) p.landed = now
          }
          p.x = x; p.y = y
        }
        const green = p.free ? p.acc : p.green
        const img = green ? sprites.acc : sprites.main
        if (formed && p.dot && !p.free) {
          // formed shape: crisp, upright symbols side by side, with a short flash on landing
          const since = now - (p.landed || 0)
          const flash = p.landed && since < 420 ? 1 - since / 420 : 0
          ctx.globalAlpha = behindText(x, y) ? 0.06 : 0.95
          const size = Math.max(8, p.dot * 1.04) * (1 + flash * 0.7)
          ctx.drawImage(flash > 0.5 ? sprites.acc : img, p.sym * SYM, 0, SYM, SYM, x - size / 2, y - size / 2, size, size)
          continue
        }
        // on the way (or drifting free): fainter, and turning
        const tw = 0.65 + 0.35 * Math.sin(now * 0.003 + p.ph * 3)
        const base = p.free ? 0.34 : p.spare ? 0.26 : 0.8
        ctx.globalAlpha = behindText(x, y) ? 0.06 : Math.min(1, base * tw)
        const size = p.free ? 7 + p.r * 3.2 : 8.5 + p.r * 2.4
        const turn = p.free ? p.ph + now * p.spin : p.spare && !morphing ? p.ph : p.tumble * (1 - ease(Math.min(1, e / (0.7 + 0.3 * p.lag))))
        const c = Math.cos(turn) * dpr, sn = Math.sin(turn) * dpr
        ctx.setTransform(c, sn, -sn, c, x * dpr, y * dpr)
        ctx.drawImage(img, p.sym * SYM, 0, SYM, SYM, -size / 2, -size / 2, size, size)
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      ctx.globalAlpha = 1
    }

    const onResize = () => { layout(); measureText(); if (shapes.length) setTargets(shapeIdx, false) }
    // In sight: some of the canvas shows. (A canvas that only touches the screen's edge, as it does while the
    // next slide is open, counts as "intersecting" for the browser: it went on drawing there, unseen.)
    const watch = () => {
      visible = inView && !document.hidden
      if (visible && alive && !raf && !timer && shapes.length) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver((entries) => { inView = entries[entries.length - 1].intersectionRatio >= 0.01; watch() }, { threshold: [0, 0.01] })
    const onVis = watch

    Promise.all([loadSymbols(), ...SHAPES.map((n) => (n === 'logo' ? sampleLogo() : sampleIcon(n)))]).then(([sym, ...s]) => {
      if (!alive) return
      symbols = sym
      shapes = s
      init()
      watch()
    }).catch(() => {})
    io.observe(canvas)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      clearTimeout(timer)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className="sk-morph" />
}
