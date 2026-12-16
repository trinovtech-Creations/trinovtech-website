import { useEffect, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import Icon from './Icon.jsx'

// Canvas of glowing dots that gather into a large tech symbol, hold it, then
// spin in a whirlpool and re-form as the next symbol. Pauses when off screen
// or in a hidden tab.

// 'logo' is the company logo (public/logo.png); the rest are icon names.
const SHAPES = ['logo', 'chip', 'cloud', 'ai', 'robot', 'iot', 'logo', 'code', 'server', 'rocket', 'shield', 'globe']
const LOGO_SRC = '/logo.png'
const LOGO_HOLD = 5000 // the logo stays a little longer
const HOLD = 3600 // ms a symbol stays formed
const MORPH = 3600 // ms of spinning between two symbols
const TURNS = 2 // extra turns of the innermost water
const ARMS = 4 // spiral arms of the whirlpool
const SAMPLE = 320 // px the icon is rasterised at for sampling

// Rasterise an icon into a mask (1 = stroke), laid out on an even grid later.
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
// Dot positions are laid out on an even grid later, sized to the particle count.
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

// Even grid of points over a shape mask, about `want` of them.
function logoGrid(L, want) {
  let step = Math.max(1, Math.sqrt(L.count / want))
  for (;;) {
    const pts = []
    for (let y = step / 2; y < L.H; y += step) {
      for (let x = step / 2; x < L.W; x += step) {
        const v = L.mask[Math.floor(y) * L.W + Math.floor(x)]
        if (v) pts.push([x / L.W - 0.5, (y - L.H / 2) / L.W, v === 2 ? 1 : 0])
      }
    }
    if (pts.length <= want || step > 40) {
      for (let i = pts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pts[i], pts[j]] = [pts[j], pts[i]]
      }
      return { pts, step }
    }
    step *= 1.04
  }
}

// Soft (out of focus) and sharp dot sprites in a colour.
function sprite(color, sharp) {
  const s = 32
  const c = document.createElement('canvas')
  c.width = c.height = s
  const g = c.getContext('2d')
  const grad = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2)
  if (sharp) {
    grad.addColorStop(0, color); grad.addColorStop(0.28, color)
    grad.addColorStop(0.36, color + '55'); grad.addColorStop(1, color + '00')
  } else {
    grad.addColorStop(0, color + 'cc'); grad.addColorStop(0.4, color + '55'); grad.addColorStop(1, color + '00')
  }
  g.fillStyle = grad
  g.fillRect(0, 0, s, s)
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
    let w = 0, h = 0, dpr = 1, raf = 0, alive = true, visible = true
    let shapes = [], parts = [], sprites = null, theme = ''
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

    // Text areas: dots passing behind them are almost hidden so the words stay clear.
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
      sprites = { soft: sprite(main, false), sharp: sprite(main, true), softA: sprite(acc, false), sharpA: sprite(acc, true) }
    }

    const setTargets = (idx, fly) => {
      const shape = shapes[idx]
      const { cx, cy, S } = geom(shape)
      const bound = parts.filter((p) => !p.free)
      const grid = logoGrid(shape, bound.length)
      const pts = grid.pts
      const dot = (grid.step * S) / shape.W // screen spacing between dots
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
        p.small = Math.max(0.42, Math.min(1, S / 620)) // smaller dots for smaller symbols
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
      const n = w < 700 ? 1000 : 2400
      parts = Array.from({ length: n }, (_, i) => ({
        // bound dots start just outside the left and right edges; free ones anywhere
        x: i % 6 === 0 ? Math.random() * w : (i % 2 ? -20 - Math.random() * 80 : w + 20 + Math.random() * 80),
        y: Math.random() * h,
        free: i % 6 === 0, // some drift freely around the screen
        vx: (Math.random() - 0.5) * 0.15, vy: -0.05 - Math.random() * 0.15,
        r: 0.9 + Math.random() * 1.3,
        ph: Math.random() * Math.PI * 2,
        acc: Math.random() < 0.16,
      }))
      measureText()
      setTargets(0, true)
      morphing = true
      phaseStart = performance.now()
    }

    const frame = (now) => {
      if (!alive) return
      raf = requestAnimationFrame(frame)
      if (!visible) return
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
          p.x += p.vx; p.y += p.vy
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
        if (formed && p.dot && !p.free) {
          // formed symbol: crisp, steady dots that just touch, with a short flash on landing
          const since = now - (p.landed || 0)
          const flash = p.landed && since < 420 ? 1 - since / 420 : 0
          ctx.globalAlpha = behindText(x, y) ? 0.06 : 0.95
          const size = Math.max(2.4, p.dot * 2.6) * (1 + flash * 0.9)
          ctx.drawImage(green || flash > 0.5 ? sprites.sharpA : sprites.sharp, x - size / 2, y - size / 2, size, size)
          continue
        }
        const tw = 0.65 + 0.35 * Math.sin(now * 0.003 + p.ph * 3)
        const base = p.free ? 0.3 : p.spare ? 0.25 : 0.78
        ctx.globalAlpha = behindText(x, y) ? 0.06 : Math.min(1, base * tw)
        const img = green ? sprites.softA : sprites.soft
        const size = p.r * 6 * (p.free ? 1 : p.small || 1)
        ctx.drawImage(img, x - size / 2, y - size / 2, size, size)
      }
      ctx.globalAlpha = 1
    }

    const onResize = () => { layout(); measureText(); if (shapes.length) setTargets(shapeIdx, false) }
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting && !document.hidden })
    const onVis = () => { visible = !document.hidden }

    Promise.all(SHAPES.map((n) => (n === 'logo' ? sampleLogo() : sampleIcon(n)))).then((s) => {
      if (!alive) return
      shapes = s
      init()
      raf = requestAnimationFrame(frame)
    }).catch(() => {})
    io.observe(canvas)
    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className="sk-morph" />
}
