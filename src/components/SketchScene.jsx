import ParticleMorph from './ParticleMorph.jsx'

// Home slide background: glowing dots that whirl from one tech symbol to the
// next, plus twinkling sparkles. Decorative only.

// ---- Twinkling sparkles ----
// Seeded random so the layout is the same on every load.
function rng(seed) {
  return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646 }
}
const SPARKS = (() => {
  const r = rng(4242)
  const out = []
  while (out.length < 46) {
    const x = r() * 100, y = 8 + r() * 90
    if (x > 14 && x < 86 && y > 30 && y < 76) continue // keep clear of the headline
    out.push({ x: x.toFixed(1), y: y.toFixed(1), s: (10 + r() * 14).toFixed(0), d: (2 + r() * 3).toFixed(1), o: (-r() * 6).toFixed(1) })
  }
  return out
})()

function Sparkles() {
  return (
    <div className="sk-field">
      {SPARKS.map((p, i) => (
        <i key={i} className="sk-spark" style={{ left: `${p.x}%`, top: `${p.y}%`, '--s': `${p.s}px`, '--tw': `${p.d}s`, '--to': `${p.o}s` }} />
      ))}
    </div>
  )
}

export default function SketchScene() {
  return (
    <div className="sk" aria-hidden="true">
      <ParticleMorph />
      <Sparkles />
      <div className="sk-fade" />
    </div>
  )
}
