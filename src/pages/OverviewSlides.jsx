import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { useLocation } from 'react-router-dom'
import SketchScene from '../components/SketchScene.jsx'
import MapBackdrop from '../components/MapBackdrop.jsx'
import AnimatedBackdrop from '../components/AnimatedBackdrop.jsx'
import Words from '../components/Words.jsx'
import Footer from '../components/Footer.jsx'
import RoadSlide from '../components/RoadSlide.jsx'
import { roadWanted } from '../components/roadMotion.js'
import { ServicesSlide, serviceSigns, SolutionsSlide, WorkSlide, ProductsSlide, AboutSlide, ContactSlide } from './HomeSections.jsx'

// The whole site's main content on one page, as full-screen slides (route: /).
// Each menu item (Home, Services, Solutions, Work, Products, About, Contact)
// scrolls to its slide; every item appears once. Detail pages (/services/:slug
// and so on) stay separate and are reached through the tiles and tags.
//
// Slide 1 (hero, with the SketchScene background) lives here; slides 2-7 are in HomeSections.jsx. Slides snap
// one per scroll (wheel, trackpad, touch). Keys: ↑ ↓ / Space / PageUp PageDown /
// Home End. Elements with `ov-a` / `fx-*` animate when their
// slide becomes active.
//
// The Services map has the "page road" theme (RoadSlide.jsx): moving on from
// it, the map drops flat, the view zooms in to the start of its road, and each
// roll, key press or swipe drives on along the road to the next stop, where
// two services stand beside it as holograms; after the last stop comes the
// next slide.

// Where the page road runs: every screen that can show the map whole (wide
// screens from 700 px high, tablets and phones from 560 px high), but not for
// people who ask for reduced motion. Everyone else gets the Services slide as
// a plain slide.
const CALM = '(prefers-reduced-motion: no-preference)'
const ROAD = `${CALM} and (min-width: 1101px) and (min-height: 700px), ${CALM} and (min-width: 340px) and (max-width: 1100px) and (min-height: 560px)`
const roadMedia = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(ROAD) : null
const watchRoad = (fn) => { roadMedia?.addEventListener('change', fn); return () => roadMedia?.removeEventListener('change', fn) }
const DRIVE_MS = 2200 // a move over the whole road block down to the next slide (a shorter way takes less)
const BACK_MS = 2200 // and from the next slide back up to the upright map
const LEAVE_MS = 1500 // the least a move on to the next slide takes, however short the way

// Delay helper: each animated element gets its own stagger slot.
const d = (n) => ({ '--d': n })

function buildSlides(go, index) { // eslint-disable-line no-unused-vars
  return [
    {
      key: 'intro',
      id: 'home',
      bg: <SketchScene />,
      body: (
        <div className="hero-c">
          <h1 className="hero-c__title">
            <Words text="Product engineering," start={0} />{' '}
            <span className="ov-shimmer"><Words text="from circuit board to cloud." start={2} /></span>
          </h1>
          <p className="hero-c__sub ov-a ov-a--up" style={d(8)}>
            Ideas in. <span>Products out.</span>
          </p>
        </div>
      ),
    },
    { key: 'services', id: 'services', road: true, signs: serviceSigns(), bg: <MapBackdrop />, body: <ServicesSlide active={index === 1} /> },
    { key: 'solutions', id: 'solutions', body: <SolutionsSlide /> },
    { key: 'work', id: 'work', body: <WorkSlide active={index === 3} /> },
    { key: 'products', id: 'products', body: <ProductsSlide /> },
    { key: 'about', id: 'about', body: <AboutSlide /> },
    { key: 'contact', id: 'contact', body: <ContactSlide /> },
  ]
}

export default function OverviewSlides() {
  const [index, setIndex] = useState(0)
  const scroller = useRef(null)
  const slideEls = useRef([])
  const indexRef = useRef(0)
  const goRef = useRef(null)
  const slides = buildSlides((id) => goRef.current(id), index)
  const last = slides.length // the footer after the last slide is one more step
  const canRoad = useSyncExternalStore(watchRoad, () => !!roadMedia?.matches, () => false)
  const [wantRoad] = useState(roadWanted) // the "Road view" button on the service pages turns the theme off here too
  const roadOn = canRoad && wantRoad
  const glide = useRef({ raf: 0, to: null, off: 0, at: 0 }) // a timed scroll over the road slide, while one runs

  // The slide in the middle of the screen becomes active and plays its animations.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const i = Number(e.target.dataset.index)
            if (Number.isNaN(i)) return
            indexRef.current = i
            setIndex(i)
          }
        })
      },
      // Active = the slide crossing the middle of the screen (works for tall slides too).
      { root: scroller.current, rootMargin: '-50% 0px -50% 0px', threshold: 0 },
    )
    slideEls.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [roadOn]) // the Services slide is another element when the page road is on

  const stopGlide = useCallback(() => {
    const g = glide.current
    if (!g.raf) return
    cancelAnimationFrame(g.raf)
    g.raf = 0
    scroller.current.style.scrollSnapType = ''
  }, [])
  useEffect(() => stopGlide, [stopGlide])

  // Scroll to `offset` px below the top of `target` in `ms`, speeding up evenly
  // until `peak` of the way and slowing down evenly after it. Used on the road
  // slide and between it and the slide after it, where the browser's own
  // smooth scroll would be over before the map has dropped. Snapping is off
  // meanwhile: it would pull every step of the way to the nearest slide.
  const glideTo = useCallback((target, offset, ms, peak) => {
    const el = scroller.current, g = glide.current
    if (g.raf && g.to === target && g.off === offset) return // already on the way there
    stopGlide()
    const from = el.scrollTop
    const dist = target.getBoundingClientRect().top - el.getBoundingClientRect().top + offset // exact, where offsetTop is rounded
    if (Math.abs(dist) < 1) return
    const t0 = performance.now()
    g.to = target
    g.off = offset
    g.at = from
    el.style.scrollSnapType = 'none'
    const step = (now) => {
      if (Math.abs(el.scrollTop - g.at) > 3) { stopGlide(); return } // something else scrolled the page: let it
      const k = Math.min(1, (now - t0) / ms)
      const part = k < peak ? (k * k) / peak : 1 - ((1 - k) * (1 - k)) / (1 - peak)
      el.scrollTo({ top: from + dist * part, behavior: 'instant' })
      g.at = el.scrollTop
      if (k < 1) { g.raf = requestAnimationFrame(step); return }
      // at a slide's top the last fraction of a px is the browser's: it puts the slide where snapping wants it
      if (!offset) target.scrollIntoView({ behavior: 'instant', block: 'start' })
      stopGlide()
    }
    g.raf = requestAnimationFrame(step)
  }, [stopGlide])

  // Scroll a slide into view (by index or slide id). Returns how long the move
  // takes when it is longer than an ordinary one (ms), otherwise 0.
  const go = useCallback((n) => {
    if (typeof n === 'string') n = slideEls.current.findIndex((el) => el?.id === n)
    const i = Math.max(0, Math.min(last, n))
    const el = scroller.current, target = slideEls.current[i]
    if (!target) return 0
    // Between the road slide and the next one: drop the map, drive over it and
    // arrive (or the same backwards), at a pace that lets it be seen.
    const from = indexRef.current
    const r = slideEls.current.findIndex((s) => s && 'road' in s.dataset)
    if (r >= 0 && (from === r || from === r + 1) && (i === r || i === r + 1)) {
      const block = slideEls.current[r]
      const whole = block.offsetHeight // from the upright map to the next slide
      const down = i > r
      if (down && el.scrollTop - block.offsetTop < 8) el.scrollTo({ top: block.offsetTop + 8, behavior: 'instant' }) // the map starts to fall at once
      if (from === r + 1 && !down && block.dataset.stops) {
        // back from the next slide: to the end of the drive, where we left it (from there, each step goes back a stop)
        const end = Number(block.dataset.stops.split(',').pop())
        const way = Math.abs(block.offsetTop + end - el.scrollTop)
        const ms = Math.max(1100, BACK_MS * Math.sqrt(Math.min(1, way / whole)))
        glideTo(block, end, ms, 0.5)
        return ms
      }
      const dist = Math.abs(target.offsetTop - el.scrollTop)
      if (dist < 1) return 0
      // on from the road to the next slide never in a hurry: the hologram melts into the page and the slide opens on the way
      const ms = Math.max(down ? LEAVE_MS : 700, (down ? DRIVE_MS : BACK_MS) * Math.sqrt(Math.min(1, dist / whole)))
      // fastest where the road block meets the next slide: of the way down, that is where the stage starts to leave
      const passed = Math.min(0.85, Math.max(0.15, 1 - el.clientHeight / dist))
      glideTo(target, 0, ms, down ? passed : 1 - passed)
      return ms
    }
    stopGlide()
    target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    return 0
  }, [last, glideTo, stopGlide])
  goRef.current = go

  // One step on (dir 1) or back (dir -1), for the wheel, the keys and a swipe.
  // On the road slide a step is the next stop of the drive along the road (the
  // first one drops the slide flat and zooms in to the start of the road);
  // past its last stop, and everywhere else, a step is the next slide. A step
  // asked for while one is still on the way goes on from where that one would
  // have ended. Returns how long a slow move takes (ms), else 0.
  const move = useCallback((dir) => {
    const i = indexRef.current
    const el = scroller.current, slide = slideEls.current[i]
    if (!slide || !('road' in slide.dataset)) return go(i + dir)
    const g = glide.current
    const onTheWay = !!g.raf && g.to === slide
    const here = el.scrollTop - slide.offsetTop
    const y = onTheWay ? g.off : here
    const stops = [0, ...(slide.dataset.stops ? slide.dataset.stops.split(',').map(Number) : [])]
    const to = dir > 0 ? stops.find((p) => p > y + 8) : [...stops].reverse().find((p) => p < y - 8)
    if (to == null) return go(i + dir)
    if (dir > 0 && here < 8) el.scrollTo({ top: slide.offsetTop + 8, behavior: 'instant' }) // the slide starts to fall at once
    const dist = Math.abs(to - (el.scrollTop - slide.offsetTop))
    // the slide says how long a move from one stop to the next takes (data-hop); a longer or shorter way takes more or less
    const hop = Number(slide.dataset.hop) || 0, gap = stops.length > 2 ? stops[2] - stops[1] : el.clientHeight
    const ms = hop ? Math.max(900, hop * Math.sqrt(Math.min(2.5, dist / gap))) : Math.min(2400, Math.max(1100, 800 + (620 * dist) / el.clientHeight))
    glideTo(slide, to, ms, onTheWay ? 0.2 : 0.5)
    return ms
  }, [go, glideTo])

  // Old anchors land on the slide that now holds that content.
  const { hash } = useLocation()
  useEffect(() => {
    const alias = { '#tech': 'services', '#industries': 'solutions', '#projects': 'work',
      '#how-we-work': 'about', '#why': 'about' }[hash]
    if (!alias) return
    const t = setTimeout(() => go(slides.findIndex((x) => x.id === alias)), 50)
    return () => clearTimeout(t)
  }, [hash]) // eslint-disable-line react-hooks/exhaustive-deps

  // At the very bottom the footer is the current step (so Up returns to Contact).
  useEffect(() => {
    const el = scroller.current
    const onScroll = () => {
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) indexRef.current = slides.length
      else if (indexRef.current === slides.length) indexRef.current = index
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    return () => el.removeEventListener('scroll', onScroll)
  }, [index, slides.length])

  // Mouse wheel / trackpad: one roll = one slide. A short lock stops a single
  // trackpad flick from skipping several slides. A slide taller than the screen
  // (small windows) scrolls normally until its edge is reached. The road slide
  // is taller too, but it is one step like the others: a roll plays its drive.
  useEffect(() => {
    const el = scroller.current
    let lockedUntil = 0
    let tailUntil = 0 // until then, wheel events without a pause belong to the roll that brought us here
    let lastWheel = 0
    const onWheel = (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return
      const now = performance.now()
      if (now - lastWheel > 140) tailUntil = 0 // a pause: what comes now is a new roll
      lastWheel = now
      const slide = slideEls.current[indexRef.current]
      const road = !!slide && 'road' in slide.dataset
      if (!road && slide && slide.offsetHeight > el.clientHeight + 4) {
        const top = el.scrollTop - slide.offsetTop
        const atTop = top <= 2
        const atBottom = top + el.clientHeight >= slide.offsetHeight - 2
        if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) return
      }
      e.preventDefault()
      if (now < lockedUntil || Math.abs(e.deltaY) < 4) return
      // The fading end of the flick that brought us to the map must not send
      // us straight on over it: the drive waits for a new roll.
      if (road && now < tailUntil) return
      const ms = move(e.deltaY > 0 ? 1 : -1)
      // on the drive a new roll may ask for the next stop while this move is still on the way; a move to another slide is waited for
      const driving = road && !!glide.current.raf && glide.current.to === slide
      lockedUntil = now + (driving ? 600 : Math.max(900, ms + 150))
      tailUntil = now + 1700
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [move])

  // Touch: on the road slide a swipe is a step, like a roll of the wheel (its
  // stage does not scroll with the finger: touch-action in the CSS). Up is on,
  // down is back. Everywhere else the page scrolls with the finger as usual.
  useEffect(() => {
    const el = scroller.current
    let touch = null // the touch that may become a step
    let lockedUntil = 0
    const onStart = (e) => {
      const stage = e.touches.length === 1 && e.target instanceof Element ? e.target.closest('.ov-road__stage') : null
      touch = stage ? { x: e.touches[0].clientX, y: e.touches[0].clientY, block: stage.parentElement, done: false } : null
    }
    const onMove = (e) => {
      if (!touch || touch.done || e.touches.length !== 1) return
      const dx = e.touches[0].clientX - touch.x, dy = e.touches[0].clientY - touch.y
      if (Math.abs(dy) < 24 || Math.abs(dy) < Math.abs(dx) * 1.2) return
      touch.done = true
      const now = performance.now()
      if (now < lockedUntil) return
      const dir = dy < 0 ? 1 : -1
      const r = slideEls.current.indexOf(touch.block)
      const top = el.scrollTop - touch.block.offsetTop
      let ms = 0
      if (top < -4) ms = go(dir > 0 ? r : r - 1) // the map is not in place yet: bring it in, or go back
      else if (top > touch.block.offsetHeight - el.clientHeight + 4) ms = go(dir > 0 ? r + 1 : r) // it is on its way out
      else { indexRef.current = r; ms = move(dir) }
      lockedUntil = now + (glide.current.raf && glide.current.to === touch.block ? 450 : Math.max(700, ms + 150))
    }
    const onEnd = () => { touch = null }
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: true })
    el.addEventListener('touchend', onEnd, { passive: true })
    el.addEventListener('touchcancel', onEnd, { passive: true })
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
    }
  }, [go, move])

  useEffect(() => {
    const onKey = (e) => {
      if (['ArrowDown', 'ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); move(1) }
      else if (['ArrowUp', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); move(-1) }
      else if (e.key === 'Home') { e.preventDefault(); go(0) }
      else if (e.key === 'End') { e.preventDefault(); go(last) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, move, last])

  return (
    <section className="ov" ref={scroller} aria-roledescription="slide show">
      <AnimatedBackdrop />

      <div className="ov-progress" aria-hidden="true">
        <span style={{ width: `${Math.min(1, (index + 1) / slides.length) * 100}%` }} />
      </div>

      {slides.map((s, i) => (s.road && roadOn ? (
        <RoadSlide
          key={`${s.key}-road`}
          active={i === index || i + 1 === index /* still drawn while we are one slide on: coming back, we reverse over the finished map */}
          signs={s.signs}
          onMap={() => { stopGlide(); slideEls.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}
          onSkip={() => go(i + 1)}
          bg={s.bg}
          slot={(el) => { slideEls.current[i] = el }}
          id={s.id}
          data-index={i}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
        >
          {s.body}
        </RoadSlide>
      ) : (
        <div
          className={`ov-slide${i === index ? ' is-active' : ''}`}
          key={s.key}
          id={s.id}
          data-index={i}
          ref={(el) => { slideEls.current[i] = el }}
          aria-roledescription="slide"
          aria-label={`${i + 1} of ${slides.length}`}
        >
          {s.bg}
          <div className="ov-slide__inner">{s.body}</div>
        </div>
      )))}

      {/* site footer closes the home page */}
      <div className="ov-foot" data-index={slides.length} ref={(el) => { slideEls.current[slides.length] = el }}>
        <Footer />
      </div>

      <button
        className={`ov-scroll-hint${index === 0 ? '' : ' is-hidden'}`}
        onClick={() => go(1)}
        aria-label="Scroll to the next slide"
      >
        <span className="ov-mouse"><span /></span>
        Scroll
      </button>

      {/* animated "back to top" at the bottom centre, after the first slide */}
      <button
        className={`ov-top${index === 0 ? ' is-hidden' : ''}`}
        onClick={() => { stopGlide(); scroller.current.scrollTo({ top: 0, behavior: 'smooth' }) }}
        aria-label="Scroll back to the top"
      >
        <span className="ov-top__arrows" aria-hidden="true"><i /><i /><i /></span>
        Top
      </button>
    </section>
  )
}
