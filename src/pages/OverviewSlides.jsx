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
// it, the map drops flat on the road, its contents stand up as holograms left
// and right of the road, and each roll walks on past them to the next slide.

// Where the page road runs: screens large enough to show the map whole, with a
// mouse, and not for people who ask for reduced motion. Everyone else gets the
// Services slide as a plain slide.
const ROAD = '(min-width: 1101px) and (min-height: 700px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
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
    { key: 'services', id: 'services', road: true, signs: serviceSigns(), bg: <MapBackdrop />, body: <ServicesSlide /> },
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

  // One step on (dir 1) or back (dir -1), for the wheel and the keys. On the
  // road slide a step is the next stop of the walk along the road (the first
  // one also drops the slide flat); past its last stop, and everywhere else, a
  // step is the next slide. Returns how long a slow move takes (ms), else 0.
  const move = useCallback((dir) => {
    const i = indexRef.current
    const el = scroller.current, slide = slideEls.current[i]
    if (!slide || !('road' in slide.dataset)) return go(i + dir)
    const y = el.scrollTop - slide.offsetTop
    const stops = [0, ...(slide.dataset.stops ? slide.dataset.stops.split(',').map(Number) : [])]
    const to = dir > 0 ? stops.find((p) => p > y + 8) : [...stops].reverse().find((p) => p < y - 8)
    if (to == null) return go(i + dir)
    if (dir > 0 && y < 8) el.scrollTo({ top: slide.offsetTop + 8, behavior: 'instant' }) // the slide starts to fall at once
    const dist = Math.abs(to - (el.scrollTop - slide.offsetTop))
    const ms = Math.min(2400, Math.max(1100, 800 + (620 * dist) / el.clientHeight))
    glideTo(slide, to, ms, 0.5)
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
      lockedUntil = now + Math.max(900, ms + 150)
      tailUntil = now + 1700
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [move])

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
