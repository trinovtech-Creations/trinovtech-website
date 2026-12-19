import { useLayoutEffect, useRef } from 'react'
import { ease } from './roadMotion.js'
import { buildWorld, poseAt, view, project, sheetMatrix, drawGround, drawFx, tintAt, smooth } from './mapDrive.js'
import { pathLength, pathPoints } from './pathPoints.js'

// The "page road" theme on a home-page slide (used for the Services map): the
// map drops flat, and we are taken along its own road.
//
// While the visitor is on the slide it stands upright and looks and works as
// it always did. Moving on from it:
//   1. the map falls backwards and lies flat, and turns into a hologram (it
//      takes the dark colours, whatever the site's theme, and its road lights up);
//   2. the view zooms in to where the road starts: the foot of the "r" of
//      "road map";
//   3. from there every step drives on along the road, through all the bends
//      of the writing, to the next stop. At each stop two services stand
//      beside the road as holograms (`signs`: one for each service, in the
//      order of the road; a sign with `first` starts an area). The road, and
//      the streets around it, take the colour of the area we are in;
//   4. after the last stop the hologram melts into the page and the next
//      slide comes in.
// Going back does the same in reverse. A long way in one go (back to the top,
// or on to the next slide from the middle) is not driven: the view rises to
// the whole map, and comes down again where it has to be.
//
// How it is built: this block is taller than the screen, and a stage stays
// pinned to the screen while the block scrolls past. How far the block has
// been scrolled says where we are: the first ZONE of a screen drops the map,
// the next ZOOM screens zoom in, then every STEP_Y screens is one stop
// (data-stops on the block: the slides' wheel, key and touch handling moves
// from one to the next). The world we drive through is drawn on a canvas, in
// the perspective the flat map is seen in (mapDrive.js); the upright slide
// lies on the same ground while we are high above it and fades out as we
// come down. The holograms are ordinary elements, placed on the screen where
// their spot on the ground is and scaled as the ground is there.
// The slide itself keeps the .ov-slide class, so it has the same box, padding
// and "active" behaviour as every other slide.

const ZONE = 0.12 // of the screen's height, scrolled while the slide drops
const LAY_AT = 6 // px scrolled into the block before the slide starts to drop
const ZOOM = 1 // screens scrolled while the view zooms in to the start of the road
const STEP_Y = 0.8 // screens scrolled from one stop to the next
const PAST = 0.9 // screens scrolled after the last stop before the stage leaves the screen
const HOP_MS = 2600 // a move from one stop to the next takes this long (read by the slides' wheel, key and touch handling)
const REST = 50 // degrees the map lies back
const HOLO_AT = 20 // degrees of tilt at which the slide turns into a hologram
// Leaving for the next slide, the hologram melts away from the bottom of the screen up, ahead of the next slide coming in
// (all in parts of the screen's height):
const MELT_FROM = 0.8 // it starts this long before the drive ends (the stage then leaves the screen, with the next slide under it)
const MELT_TO = 0.55 // and is over when the stage has moved this far up
const MELT_SOFT = 0.7 // how tall the soft edge between gone and still there is
const COME_FROM = 0.6 // the next slide starts to open this long before the drive ends, so that it is opening as it comes into sight

export default function RoadSlide({ active, bg, children, slot, signs = [], onMap, onSkip, ...rest }) {
  const blockRef = useRef(null)
  const stageRef = useRef(null)
  const groundRef = useRef(null)
  const mapRef = useRef(null)
  const planeRef = useRef(null)
  const sheetRef = useRef(null)
  const paperRef = useRef(null)
  const fxRef = useRef(null)
  const fogRef = useRef(null)
  const hudRef = useRef(null)

  // the areas, in the order of the road, and how many stops there are (two services at a stop)
  const areas = []
  signs.forEach((g, k) => { if (!k || g.first) areas.push({ tone: g.tone, ...g.area, count: 0 }); areas[areas.length - 1].count++ })
  const stopCount = areas.reduce((n, a) => n + Math.ceil(a.count / 2), 0)
  const areasKey = areas.map((a) => `${a.tone}${a.count}`).join(' ')

  useLayoutEffect(() => {
    const block = blockRef.current, stage = stageRef.current, sheet = sheetRef.current, plane = planeRef.current
    const el = block.parentElement // the slides' scroll box (.ov)
    const map = mapRef.current, fx = fxRef.current, hud = hudRef.current
    const ground = map.getContext('2d'), light = fx.getContext('2d')
    const holos = [...stage.querySelectorAll('.ov-holo')].map((node) => ({ node, stand: node.querySelector('.ov-holo__stand'), on: false }))
    const say = { n: hud.querySelector('.hud-n'), name: hud.querySelector('.hud-name'), count: hud.querySelector('.hud-count'), bar: hud.querySelector('.hud-bar i') }
    const st = {
      top: 0, zone: 0, y: 0, was: 0, speed: 0, vh: 0, vw: 0, end: 0, unpin: 0, high: 0, come: 0, melt0: 0, melt1: 0, front: 2,
      flat: false, tilt: 0, turn: 0, landed: false, arc: 0, lift: 1, fly: false, drawn: '', shone: '', stop: -1, driving: false,
      holo: false, themed: false, dark: false, coming: false, away: false, sw: 0, raf: 0, nap: 0, still: false, last: 0, home: [0, 0], tube: 20, made: '',
    }
    let world = null
    let ys = [] // how far the block is scrolled at each stop, in px
    let stopsOn = new Float32Array(0)

    // the slide as a hologram: the dark colours (on a light site too), from part of the way down
    const skin = (holo) => {
      if (holo === st.holo) return
      st.holo = holo
      block.classList.toggle('is-holo', holo)
      const turn = holo ? document.documentElement.dataset.theme !== 'dark' : st.themed
      if (turn) {
        // all its colours change at once, in one drawing: left to themselves they would each fade over, and the slide be drawn again and again while it falls
        sheet.classList.add('is-switching')
        if (holo) sheet.dataset.theme = 'dark'
        else delete sheet.dataset.theme
        st.themed = holo
        cancelAnimationFrame(st.sw)
        st.sw = requestAnimationFrame(() => { st.sw = requestAnimationFrame(() => sheet.classList.remove('is-switching')) })
      }
      dim()
    }
    // while the hologram fills the screen, the page is dark behind what floats over it (the logo: <html data-holo>)
    const dim = () => {
      // how much of the hologram is still there behind the logo, at the top of the screen
      const left = (st.front - (Math.max(0, st.y - st.unpin) + 36) / (st.vh || 1)) / MELT_SOFT
      const dark = st.holo && st.y < st.end && left > 0.55
      if (dark !== st.dark) { st.dark = dark; document.documentElement.toggleAttribute('data-holo', dark) }
    }
    // The hologram melting into the page on the way to the next slide (and coming back on the way up): the stage is
    // masked from a line (front, a part of its height from the top) down, with a soft edge above that line.
    const melt = (y) => {
      const q = Math.min(1, Math.max(0, (y - st.melt0) / (st.melt1 - st.melt0 || 1)))
      const front = (1 + MELT_SOFT) * (1 - q)
      if (front === st.front) return
      st.front = front
      stage.style.maskImage = stage.style.webkitMaskImage = q ? `linear-gradient(to bottom, #000 ${((front - MELT_SOFT) * 100).toFixed(2)}%, transparent ${(front * 100).toFixed(2)}%)` : ''
    }
    // The slide after this one opens early on the way to it: it plays its entrance (.is-visible) and stands at full
    // size (.is-coming) from a little before it comes into sight, until it is in place and the slides' own "active" has taken over.
    const after = block.nextElementSibling?.classList.contains('ov-slide') ? block.nextElementSibling : null
    const come = (y) => {
      const coming = y >= st.come && y < st.high
      if (coming === st.coming) return
      st.coming = coming
      if (after) { after.classList.toggle('is-visible', coming); after.classList.toggle('is-coming', coming) }
    }

    // where the block's scroll puts us: how far along the road, and how high above it
    const arcOf = (y) => {
      const s = world.stops, last = s.length - 1
      if (y <= ys[0] || !last) return s[0].s
      if (y >= ys[last]) return s[last].s + Math.min(1, (y - ys[last]) / (st.unpin - ys[last] || 1)) * (world.end - s[last].s) * 0.8
      const k = Math.min(last - 1, Math.floor((y - ys[0]) / (ys[1] - ys[0])))
      return s[k].s + ((y - ys[k]) / (ys[k + 1] - ys[k])) * (s[k + 1].s - s[k].s)
    }
    const liftOf = (y) => 1 - smooth((y - st.zone) / (ys[0] - st.zone || 1))

    const hide = (h) => { if (h.on) { h.on = false; h.node.classList.remove('is-on'); h.stand.style.opacity = '' } }
    const draw = (now) => {
      const lit = ease((st.tilt - 24) / 20) // everything of light comes on as the map lands
      plane.style.transform = st.tilt ? `rotateX(${st.tilt.toFixed(3)}deg)` : ''
      groundRef.current.style.opacity = paperRef.current.style.opacity = ease(st.tilt / 9).toFixed(3)
      fogRef.current.style.opacity = ease(st.tilt / 34).toFixed(3)
      st.still = false
      if (!world) return
      const v = view(world, poseAt(world, st.arc, st.lift, st.home), st.tilt)
      // the upright slide lies on the same ground while we are high above it, and is gone on the drive
      const paper = smooth((st.lift - 0.45) / 0.35)
      sheet.style.transform = st.lift < 0.9995 ? sheetMatrix(world, v, st.home) : ''
      sheet.style.opacity = paper < 0.999 ? paper.toFixed(3) : ''
      sheet.style.visibility = paper < 0.004 ? 'hidden' : ''
      // the stops near us show: their marks on the ground and their holograms
      const low = 1 - smooth((st.lift - 0.1) / 0.4)
      world.stops.forEach((s, k) => { stopsOn[k] = low * (1 - smooth((Math.abs(st.arc - s.s) - 0.5 * world.hop) / (0.35 * world.hop))) })
      const o = { arc: st.arc, lit, road: 1 - smooth((st.lift - 0.72) / 0.28), grid: 1 - smooth((st.lift - 0.3) / 0.45), tube: st.tube, tint: tintAt(world, st.arc), stopsOn }
      const key = `${st.arc.toFixed(1)} ${st.lift.toFixed(4)} ${st.tilt.toFixed(2)}`
      if (key !== st.drawn) {
        st.drawn = key
        drawGround(ground, world, v, o)
        world.stops.forEach((s, k) => {
          for (const spot of s.spots) {
            const h = holos[spot.item]
            if (!h) continue
            const [x, y, f, T] = project(v, spot.x, spot.y)
            // gone as it passes under us, and not yet there while it is far up the road, in the haze
            const show = lit * stopsOn[k] * ease((T + st.vh * 0.12) / (st.vh * 0.16)) * (1 - ease((T - st.vh * 1.3) / (st.vh * 0.5)))
            if (show < 0.01) { hide(h); continue }
            if (!h.on) { h.on = true; h.node.classList.add('is-on') } // only the ones in sight are drawn (and run their effects)
            h.node.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${f.toFixed(4)})`
            h.node.style.zIndex = String(Math.max(1, 5000 - Math.round(T)))
            h.stand.style.opacity = show.toFixed(3)
          }
        })
      }
      // what moves while we stand still: the lights (frame() slows down while they are all that moves)
      st.still = key === st.shone
      st.shone = key
      drawFx(light, world, v, o, now)
      // the sign over the drive: which area we are in, which services stand here
      const driving = st.flat && st.lift < 0.5 && st.y < st.unpin - st.vh * 0.25
      if (driving !== st.driving) { st.driving = driving; block.classList.toggle('is-driving', driving) }
      let k = 0
      for (let j = 1; j < world.stops.length; j++) if (Math.abs(world.stops[j].s - st.arc) < Math.abs(world.stops[k].s - st.arc)) k = j
      if (k !== st.stop) {
        st.stop = k
        const s = world.stops[k], area = world.groups[s.area]
        hud.style.setProperty('--tint', area.tone.join(', '))
        say.n.textContent = area.n || ''
        say.name.textContent = area.name || ''
        say.count.textContent = `${s.items.map((i) => i + 1).join(' & ')} of ${holos.length}`
        say.bar.style.transform = `scaleX(${((k + 1) / world.stops.length).toFixed(3)})`
      }
    }
    const frame = (now) => {
      st.raf = 0
      const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000))
      st.last = now
      st.speed += (Math.abs(st.y - st.was) / dt - st.speed) * (1 - Math.exp(-dt / 0.12))
      st.was = st.y
      // the fall and the standing up
      if (!st.flat) {
        // the map stands up and stops dead: a spring with no bounce
        st.landed = false
        st.turn += (-110 * st.tilt - 21 * st.turn) * dt
        st.tilt += st.turn * dt
        if (st.tilt < 0.03) { st.tilt = 0; st.turn = 0 }
      } else if (!st.landed) {
        // it falls and settles: a spring with a little bounce
        st.turn += (72 * (REST - st.tilt) - 7.6 * st.turn) * dt
        st.tilt += st.turn * dt
        if (Math.abs(REST - st.tilt) < 0.04 && Math.abs(st.turn) < 0.4) { st.tilt = REST; st.turn = 0; st.landed = true }
      }
      skin(st.tilt > HOLO_AT)
      if (world) {
        // where we should be, and how high: on the road where the scroll says, unless that is far from where we are
        const to = arcOf(st.y), gap = Math.abs(to - st.arc)
        if (!st.fly && gap > world.hop * 2.3) st.fly = true
        else if (st.fly && gap < world.lat * 0.5 && st.speed < st.vh * 1.2) st.fly = false
        const down = st.flat && st.tilt > 42 // the map has landed: only then do we come down to the road
        const high = down ? Math.max(liftOf(st.y), st.fly ? 1 : 0) : 1
        st.lift += (high - st.lift) * (1 - Math.exp(-dt / (high > st.lift ? 0.24 : 0.36)))
        if (Math.abs(high - st.lift) < 0.0006) st.lift = high
        // along the road a little softly, as a car follows; over a long way only once we are high above the map
        const reach = st.fly ? smooth((st.lift - 0.6) / 0.35) : 1
        if (reach > 0) st.arc += (to - st.arc) * (1 - Math.exp((-dt * reach) / 0.085))
        if (Math.abs(to - st.arc) < 0.05) st.arc = to
      }
      draw(now)
      // go on while the map is down and in sight (its lights move), or still on its way up
      if ((st.flat || st.tilt > 0) && st.y < st.high - 2) {
        // Standing still, only the lights move: thirty pictures a second are enough, and the next one is asked
        // for after a pause, not on every frame (a page that asks for every frame makes the browser work
        // through all its other animations on the main thread each time as well).
        if (st.still) st.nap = setTimeout(wake, 24)
        else st.raf = requestAnimationFrame(frame)
      }
    }
    const wake = () => { st.nap = 0; if (!st.raf) st.raf = requestAnimationFrame(frame) }
    const kick = () => {
      if (st.raf) return
      if (st.nap) { clearTimeout(st.nap); st.nap = 0 } // woken early: the clock is still right
      else st.last = performance.now()
      st.raf = requestAnimationFrame(frame)
    }

    const lay = (flat) => { if (st.flat !== flat) { st.flat = flat; block.classList.toggle('is-flat', flat) } }
    const read = () => {
      const y = el.scrollTop - st.top
      if (y <= LAY_AT) lay(false)
      else if (y >= st.zone) lay(true)
      else if (y !== st.y) lay(y > st.y) // inside the zone: down drops it, up stands it
      st.y = y
      // past the whole block (we are on the next slide): the upright map's animations stand still (.is-away in the CSS)
      const away = y >= st.high - 2
      if (away !== st.away) { st.away = away; block.classList.toggle('is-away', away) }
      melt(y)
      come(y)
      dim()
      kick()
    }
    const measure = () => {
      const vh = stage.clientHeight, vw = stage.clientWidth
      if (!vh || !vw) return
      st.vh = vh
      st.vw = vw
      st.top = block.offsetTop
      st.zone = vh * ZONE
      ys = Array.from({ length: stopCount }, (_, k) => st.zone + (ZOOM + k * STEP_Y) * vh)
      st.end = block.offsetHeight - 40 // scrolled this far, the stage has left the top of the screen
      st.unpin = block.offsetHeight - vh // scrolled this far, the drive is over and the stage starts to leave
      st.melt0 = st.unpin - vh * MELT_FROM
      st.melt1 = st.unpin + vh * MELT_TO
      st.high = block.offsetHeight
      st.come = st.unpin - vh * COME_FROM
      stage.style.perspective = `${(1.25 * vh).toFixed(1)}px` // the eye mapDrive.js draws for
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      for (const [c, g] of [[map, ground], [fx, light]]) {
        if (c.width !== Math.round(vw * dpr) || c.height !== Math.round(vh * dpr)) { c.width = Math.round(vw * dpr); c.height = Math.round(vh * dpr) }
        g.setTransform(dpr, 0, 0, dpr, 0, 0)
      }
      // the world: the map's road as it is drawn on this screen, enlarged
      const root = sheet.querySelector('.rd'), track = root?.querySelector('.rd-track'), lead = root?.querySelector('.rd-lead')
      if (root && track && lead && root.offsetWidth && getComputedStyle(track.ownerSVGElement).display !== 'none') {
        const W = root.offsetWidth, H = root.offsetHeight
        const made = `${track.getAttribute('d').length} ${W} ${H} ${vw} ${vh}`
        if (made !== st.made) {
          st.made = made
          const [bw, bh] = root.dataset.vb.split(' ').map(Number), [ux, uy] = root.dataset.unit.split(' ').map(Number)
          // (the points come from our own reading of the path: asking the browser for 4800 of them froze the page for seconds)
          const road = track.getAttribute('d'), count = 4800
          const raw = pathPoints(road, count).map(([x, y]) => [(x * W) / bw, (y * H) / bh])
          const tones = areas.map((a) => {
            const node = holos.find((h) => h.node.classList.contains(a.tone))?.node
            const rgb = node ? getComputedStyle(node).getPropertyValue('--tint').split(',').map((x) => parseInt(x, 10)) : []
            return rgb.length === 3 && rgb.every((x) => x >= 0) ? rgb : [96, 165, 235]
          })
          world = buildWorld({
            raw, startAt: Math.round((count * pathLength(lead.getAttribute('d'))) / pathLength(road)), W, H, vw, vh,
            unit: [(ux * W) / bw, (uy * H) / bh], groups: areas.map((a, k) => ({ ...a, tone: tones[k] })),
          })
          stopsOn = new Float32Array(world.stops.length)
          let x = 0, y = 0
          for (let e = root; e && e !== sheet; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop }
          st.home = [x, y]
          st.tube = parseFloat(getComputedStyle(root.querySelector('.rd-road--base')).strokeWidth) || 20
          block.style.setProperty('--hw', `${world.hw.toFixed(1)}px`)
          st.arc = Math.min(Math.max(st.arc, world.stops[0].s), world.end)
          st.stop = -1
        }
      } else { world = null; st.made = '' }
      st.drawn = ''
      block.dataset.stops = ys.map((y) => Math.round(y)).join(',')
      block.dataset.hop = String(HOP_MS)
      if (world && !st.flat) st.arc = arcOf(el.scrollTop - st.top)
      read()
    }
    // keyboard: a link on the map that takes focus is shown on the upright map
    // (the browser's own "scroll it into view" does not know the map lies flat)
    const onFocus = (e) => {
      if (!(e.target instanceof HTMLElement) || !e.target.matches(':focus-visible')) return
      requestAnimationFrame(() => { if (Math.abs(el.scrollTop - st.top) > 1) el.scrollTo({ top: st.top, behavior: 'instant' }) })
    }

    measure()
    // The browser's scroll anchoring must leave this scroll box alone: after the
    // drive it would nudge the page a few px off the next slide (seen when the
    // slides start between pixels), and a box that snaps to slides has no use for it.
    el.style.overflowAnchor = 'none'
    const ro = new ResizeObserver(measure)
    ro.observe(block)
    ro.observe(el)
    const root = sheet.querySelector('.rd')
    if (root) ro.observe(root)
    // the map draws another road when its shape changes (wide or tall): the world follows
    const mo = new MutationObserver(measure)
    if (root) mo.observe(root, { attributes: true, attributeFilter: ['data-vb'] })
    el.addEventListener('scroll', read, { passive: true })
    sheet.addEventListener('focusin', onFocus)
    return () => {
      cancelAnimationFrame(st.raf)
      cancelAnimationFrame(st.sw)
      clearTimeout(st.nap)
      plane.style.transform = ''
      sheet.style.transform = sheet.style.opacity = sheet.style.visibility = ''
      holos.forEach(hide)
      skin(false)
      sheet.classList.remove('is-switching')
      stage.style.maskImage = stage.style.webkitMaskImage = ''
      stage.style.perspective = ''
      if (after) after.classList.remove('is-visible', 'is-coming')
      block.classList.remove('is-flat', 'is-driving', 'is-away')
      el.style.overflowAnchor = ''
      ro.disconnect()
      mo.disconnect()
      el.removeEventListener('scroll', read)
      sheet.removeEventListener('focusin', onFocus)
    }
  }, [areasKey, stopCount]) // eslint-disable-line react-hooks/exhaustive-deps

  // how much longer than the screen the block is, in hundredths of the screen's height: the drop, the zoom, the drive
  const extra = (ZONE + ZOOM + Math.max(0, stopCount - 1) * STEP_Y + PAST) * 100

  return (
    <div className="ov-road ov-road--holo" data-road="" style={{ '--extra': extra }} ref={(node) => { blockRef.current = node; slot(node) }} {...rest}>
      <div className="ov-road__stage" ref={stageRef}>
        <div className="ov-road__ground" ref={groundRef} aria-hidden="true" />
        {/* the world we drive through: the map of light */}
        <canvas className="ov-road__map" ref={mapRef} aria-hidden="true" />
        <div className="ov-road__plane" ref={planeRef}>
          <div className={`ov-slide ov-road__sheet${active ? ' is-active' : ''}`} ref={sheetRef}>
            <div className="ov-road__paper" ref={paperRef} aria-hidden="true" />
            {bg}
            <div className="ov-slide__inner">{children}</div>
          </div>
          {/* a line of light that runs up the map as it switches on */}
          <span className="ov-road__scan" aria-hidden="true" />
        </div>
        {/* the marker and the lights on the road */}
        <canvas className="ov-road__map" ref={fxRef} aria-hidden="true" />
        {/* the holograms: the same links as on the slide itself, so they are for the eye, the mouse and the finger only */}
        <div className="ov-road__holos" aria-hidden="true">
          {signs.map((g, k) => (
            <div key={g.key} className={`ov-holo ${g.tone || ''}`} style={{ '--k': k, '--j': k % 2 }}>
              <div className="ov-holo__stand">
                <div className="ov-holo__card">{g.body}</div>
                <span className="ov-holo__beam" />
              </div>
            </div>
          ))}
        </div>
        <div className="ov-road__fog" ref={fogRef} aria-hidden="true" />
        {/* the sign over the drive: where we are, and the ways out */}
        <div className="ov-road__hud" ref={hudRef}>
          <button type="button" className="hud-btn" onClick={onMap} tabIndex={-1}><span aria-hidden="true">&#8593;</span> Map</button>
          <p className="hud-now" aria-hidden="true">
            <b className="hud-n" /><span className="hud-name" /><i className="hud-count" />
          </p>
          <button type="button" className="hud-btn" onClick={onSkip} tabIndex={-1}>Skip <span aria-hidden="true">&#8595;</span></button>
          <span className="hud-bar" aria-hidden="true"><i /></span>
        </div>
      </div>
    </div>
  )
}
