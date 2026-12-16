import { useLayoutEffect, useRef } from 'react'
import { createRoad, ease } from './roadMotion.js'
import HoloFloor from './HoloFloor.jsx'

// The "page road" theme on a home-page slide (used for the Services map): the
// slide drops flat on the road and we drive over it on the way to the next one.
//
// While the visitor is on the slide it stands upright and looks and works as
// it always did. Scrolling on from it makes it fall backwards onto the road;
// scrolling further drives over it until it is behind us and the open road is
// ahead, and then the next slide comes in. Scrolling back does the same in
// reverse and the slide stands up again.
//
// How it is built: this block is taller than the screen, and a stage stays
// pinned to the screen while the block scrolls past. In the stage one plane
// (the road, with the slide lying on it) is tilted and slid by roadMotion.js,
// from how far the block has been scrolled:
//   the first ZONE of a screen   going down through it the slide drops flat,
//                                coming back up through it the slide stands up
//                                (nothing is driven there)
//   the rest of the block        the drive, one px of road for one px scrolled
// The slide itself keeps the .ov-slide class, so it has the same box, padding
// and "active" behaviour as every other slide. The road, the ground and the
// slide's paper backing are faded in with the tilt, so nothing of them shows
// while the slide stands upright.
//
// Holograms (`signs`): with these, the ground is not a road but a map drawn
// in light (HoloFloor.jsx), and the slide's contents stand on it as small
// panels of light, one for each item, at its location on that map: left and
// right of the route in turn. The slide itself turns into a hologram as it
// drops (it takes the dark colours, whatever the site's theme, and its
// [data-holo] parts light up), we drive over it, and then walk through the
// map. Each panel stands on a point of the plane and is turned back by the
// plane's tilt, so it always faces the screen. The items come in groups (a
// sign with `first` starts one, and `area` names it): each group is a district
// of the map. A roll of the wheel walks on to the next group (data-stops on
// the block, read by the slides' wheel and key handling): at each stop we
// stand at the district's border, its holograms line the route ahead, the
// first one close by on the left, and the next district shows far off in the haze.
// After the last district the hologram melts into the page: it goes from the
// bottom of the screen up, with a soft edge, and the next slide comes in where
// it has gone, so the two looks never meet at a hard line. The next slide
// starts to open (its entrance animations) a little before it comes into
// sight, so nothing waits on an empty page.

const ZONE = 0.12 // of the screen's height, scrolled while the slide drops
const LAY_AT = 6 // px scrolled into the block before the slide starts to drop
const DRIVE = 1.04 // of the screen's height: the drive over a slide with no holograms (it ends with the slide behind us)
// the holograms, in hundredths of the screen's height along the road from the slide's near edge
const SIGN_FIRST = 113 // where the first one stands: past the slide, so that the slide is just behind us at the first group's stop
const SIGN_GAP = 11.5 // from one to the next (they stand left and right in turn, so twice this along one side: just enough for one not to cover the next)
const SIGN_BREAK = 16 // added between two groups
const SIGN_NEAR = 12 // how far ahead of us a group's first hologram stands at its stop
const SIGN_PAST = 35 // how far behind us the last one is when the walk ends
const RUN_PAST = 360 // how far the ground goes on past the walk (as --run in the CSS)
const HOLO_AT = 20 // degrees of tilt at which the slide turns into a hologram
// Leaving for the next slide, the hologram melts away from the bottom of the screen up, ahead of the next slide coming in
// (all in parts of the screen's height):
const MELT_FROM = 0.8 // it starts this long before the walk ends (the stage then leaves the screen, with the next slide under it)
const MELT_TO = 0.55 // and is over when the stage has moved this far up
const MELT_SOFT = 0.7 // how tall the soft edge between gone and still there is
const COME_FROM = 0.6 // the next slide starts to open this long before the walk ends, so that it is opening as it comes into sight

export default function RoadSlide({ active, bg, children, slot, signs = [], ...rest }) {
  const blockRef = useRef(null)
  const stageRef = useRef(null)
  const groundRef = useRef(null)
  const planeRef = useRef(null)
  const tarRef = useRef(null)
  const sheetRef = useRef(null)
  const paperRef = useRef(null)
  const fogRef = useRef(null)

  useLayoutEffect(() => {
    const block = blockRef.current, stage = stageRef.current, sheet = sheetRef.current
    const el = block.parentElement // the slides' scroll box (.ov)
    const plane = planeRef.current
    const st = { top: 0, zone: 0, len: 0, end: 0, y: 0, vh: 0, flat: false, holo: false, themed: false, dark: false, sw: 0, melt0: 0, melt1: 0, unpin: 0, front: 2, high: 0, come: 0, coming: false } // top: where the block starts on the scroll bar; len: how long the drive is
    // the holograms: where each stands (px along the road from the slide's near edge), its panel and its pad of light on the ground
    const holos = [...plane.querySelectorAll('.ov-holo')].map((node, k) => ({ node, stand: node.querySelector('.ov-holo__stand'), pad: node.querySelector('.ov-holo__pad'), first: !k || 'first' in node.dataset, d: 0, on: false }))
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
      const q = holos.length ? Math.min(1, Math.max(0, (y - st.melt0) / (st.melt1 - st.melt0 || 1))) : 0
      const front = (1 + MELT_SOFT) * (1 - q)
      if (front === st.front) return
      st.front = front
      stage.style.maskImage = stage.style.webkitMaskImage = q ? `linear-gradient(to bottom, #000 ${((front - MELT_SOFT) * 100).toFixed(2)}%, transparent ${(front * 100).toFixed(2)}%)` : ''
    }
    // The slide after this one opens early on the way to it: it plays its entrance (.is-visible) and stands at full
    // size (.is-coming) from a little before it comes into sight, until it is in place and the slides' own "active" has taken over.
    const after = block.nextElementSibling?.classList.contains('ov-slide') ? block.nextElementSibling : null
    const come = (y) => {
      const coming = holos.length > 0 && y >= st.come && y < st.high
      if (coming === st.coming) return
      st.coming = coming
      if (after) { after.classList.toggle('is-visible', coming); after.classList.toggle('is-coming', coming) }
    }
    const stand = (tilt, s, speed) => {
      skin(tilt > HOLO_AT)
      // they come on as the slide lands, and go dim while we drive fast (the long way back to the upright slide,
      // or off to the next slide): at a walk, from one stop to the next, they stay fully lit
      const lit = ease((tilt - 24) / 20) * (1 - ease((speed / st.vh - 1.6) / 1.2))
      const turn = `rotateX(${(-tilt).toFixed(3)}deg)`
      for (const h of holos) {
        const ahead = h.d - s // how far in front of us it stands
        // gone as we walk past it, and not yet there while it is far up the road, in the haze
        const o = lit * ease((ahead + st.vh * 0.12) / (st.vh * 0.16)) * (1 - ease((ahead - st.vh * 0.85) / (st.vh * 0.35)))
        const on = o >= 0.01
        if (on !== h.on) { h.on = on; h.node.classList.toggle('is-on', on) } // only the ones in sight are drawn (and run their effects)
        if (!on) continue
        h.stand.style.transform = turn
        h.stand.style.opacity = h.pad.style.opacity = o.toFixed(3)
      }
    }
    const road = createRoad(plane, [[groundRef.current, 9], [tarRef.current, 9], [paperRef.current, 9], [fogRef.current, 34]], holos.length ? stand : null)

    const lay = (flat) => {
      road.lay(flat)
      if (st.flat !== flat) { st.flat = flat; block.classList.toggle('is-flat', flat) }
    }
    const read = () => {
      const y = el.scrollTop - st.top
      if (y <= LAY_AT) lay(false)
      else if (y >= st.zone) lay(true)
      else if (y !== st.y) lay(y > st.y) // inside the zone: down drops it, up stands it
      st.y = y
      melt(y)
      come(y)
      dim()
      road.drive(Math.min(st.len, Math.max(0, y - st.zone)))
    }
    const measure = () => {
      const vh = stage.clientHeight
      st.vh = vh
      st.top = block.offsetTop
      st.zone = vh * ZONE
      st.len = Math.max(0, block.offsetHeight - vh - st.zone)
      st.end = block.offsetHeight - 40 // scrolled this far, the stage has left the top of the screen
      st.unpin = block.offsetHeight - vh // scrolled this far, the walk is over and the stage starts to leave
      st.melt0 = st.unpin - vh * MELT_FROM
      st.melt1 = st.unpin + vh * MELT_TO
      st.high = block.offsetHeight
      st.come = st.unpin - vh * COME_FROM
      holos.forEach((h) => { h.d = plane.clientHeight - h.node.offsetTop })
      // where a roll stops: with a group's first hologram close by and the rest of the group lining the road ahead
      block.dataset.stops = holos.filter((h) => h.first).map((h) => Math.round(st.zone + h.d - (vh * SIGN_NEAR) / 100)).join(',')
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
    el.addEventListener('scroll', read, { passive: true })
    sheet.addEventListener('focusin', onFocus)
    return () => {
      road.stop()
      holos.forEach((h) => { h.node.classList.remove('is-on'); h.stand.style.transform = ''; h.stand.style.opacity = ''; h.pad.style.opacity = '' })
      skin(false)
      cancelAnimationFrame(st.sw)
      sheet.classList.remove('is-switching')
      stage.style.maskImage = stage.style.webkitMaskImage = ''
      if (after) after.classList.remove('is-visible', 'is-coming')
      block.classList.remove('is-flat')
      el.style.overflowAnchor = ''
      ro.disconnect()
      el.removeEventListener('scroll', read)
      sheet.removeEventListener('focusin', onFocus)
    }
  }, [])

  // where each hologram stands (hundredths of the screen's height along the road) and on which side:
  // left and right in turn, starting on the left in every group, with a longer gap between two groups
  let at = SIGN_FIRST - SIGN_GAP
  let nth = 0
  const posts = signs.map((g, k) => {
    if (g.first) { nth = 0; if (k) at += SIGN_BREAK }
    at += SIGN_GAP
    return { ...g, d: at, nth, right: nth++ % 2 === 1 }
  })
  // how much longer than the screen the block is, in hundredths of the screen's height: the drop, then the walk
  const extra = ZONE * 100 + (posts.length ? at + SIGN_PAST : DRIVE * 100)

  return (
    <div className={`ov-road${posts.length ? ' ov-road--holo' : ''}`} data-road="" style={{ '--extra': extra }} ref={(node) => { blockRef.current = node; slot(node) }} {...rest}>
      <div className="ov-road__stage" ref={stageRef}>
        <div className="ov-road__ground" ref={groundRef} aria-hidden="true" />
        <div className="ov-road__plane" ref={planeRef}>
          {/* everything that lies flat on the road */}
          <div className="ov-road__flat">
            {posts.length
              ? <div className="ov-road__floor" ref={tarRef} aria-hidden="true"><HoloFloor posts={posts} long={extra + RUN_PAST + 100} /></div>
              : <div className="ov-road__tar" ref={tarRef} aria-hidden="true" />}
            <div className={`ov-slide ov-road__sheet${active ? ' is-active' : ''}`} ref={sheetRef}>
              <div className="ov-road__paper" ref={paperRef} aria-hidden="true" />
              {bg}
              <div className="ov-slide__inner">{children}</div>
            </div>
          </div>
          {/* a line of light that runs up the map as it switches on */}
          {posts.length > 0 && <span className="ov-road__scan" aria-hidden="true" />}
          {/* the holograms: the same links as on the slide itself, so they are for the eye and the mouse only */}
          {posts.map((g, k) => (
            <div key={g.key} className={`ov-holo ov-holo--${g.right ? 'right' : 'left'} ${g.tone || ''}`} style={{ '--d': g.d, '--k': k, '--j': g.nth }} data-first={g.first ? '' : undefined} aria-hidden="true">
              <span className="ov-holo__pad" />
              <div className="ov-holo__stand">
                <div className="ov-holo__card">{g.body}</div>
                <span className="ov-holo__beam" />
              </div>
            </div>
          ))}
        </div>
        <div className="ov-road__fog" ref={fogRef} aria-hidden="true" />
      </div>
    </div>
  )
}
