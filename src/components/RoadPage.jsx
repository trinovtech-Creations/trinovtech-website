import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { ROAD_KEY, roadWanted, createRoad } from './roadMotion.js'

// "Page road": the page drops flat on the ground and scrolling drives over it.
//
// The page first shows upright, as usual. Then it falls backwards and lies on
// the road, seen from the driver's seat. Its sections lie one after the other
// along the road, the first one nearest, so driving forward (scrolling down)
// brings the next section towards us and under us.
//
// How it is built: the wrapper is as tall as the drive is long, so the page
// scrolls with the browser's own scrolling (wheel, keys, scroll bar). A stage
// stays pinned to the screen while that scrolls past. In it, one plane (the
// road, with the page on it) is tilted back about the screen's bottom edge and
// slid along itself by the distance scrolled. After the drive the stage
// scrolls away and the footer follows as usual.
//
// Large screens with a mouse only, and not for people who ask for reduced
// motion: everyone else gets the page as it normally is. The "Road view"
// button stands the page back up for anyone who wants to read it that way.

const CAN = '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
const END_AHEAD = 0.45 // of the screen's height: how much of the page is still ahead when the drive ends
const DROP_AFTER = 780 // ms the page stands upright before it drops (the page loader is gone by then)

const media = typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(CAN) : null
const watchMedia = (fn) => { media?.addEventListener('change', fn); return () => media?.removeEventListener('change', fn) }

export default function RoadPage({ children }) {
  const can = useSyncExternalStore(watchMedia, () => !!media?.matches, () => false)
  const [want, setWant] = useState(roadWanted)
  const on = can && want
  const wrapRef = useRef(null)
  const stageRef = useRef(null)
  const planeRef = useRef(null)
  const sheetRef = useRef(null)
  const fogRef = useRef(null)

  useLayoutEffect(() => {
    if (!on) return undefined
    const wrap = wrapRef.current, stage = stageRef.current, plane = planeRef.current, sheet = sheetRef.current
    const road = createRoad(plane, [[fogRef.current, 34]])
    const st = { len: 0, top: 0, vh: 0 } // len: how long the drive is; top: where it starts on the scroll bar
    const along = () => Math.min(st.len, Math.max(0, window.scrollY - st.top))

    const read = () => {
      const goal = along()
      if (goal > 2) road.lay(true) // a visitor who scrolls at once does not wait for the drop
      road.drive(goal)
    }
    const measure = () => {
      st.vh = stage.clientHeight
      st.len = Math.max(0, sheet.offsetHeight - st.vh * END_AHEAD)
      wrap.style.height = `${st.len + st.vh}px`
      st.top = wrap.getBoundingClientRect().top + window.scrollY
      read()
    }
    // keyboard: bring the thing that takes focus onto the road just ahead of us
    // (the browser's own "scroll it into view" does not know the page lies flat)
    const onFocus = (e) => {
      const el = e.target
      if (!(el instanceof HTMLElement) || !el.matches(':focus-visible')) return
      let y = 0
      for (let n = el; n && n !== sheet; n = n.offsetParent) y += n.offsetTop
      const far = sheet.offsetHeight - (y + el.offsetHeight) // from the page's start, along the road
      const to = st.top + Math.min(st.len, Math.max(0, far - st.vh * 0.2))
      requestAnimationFrame(() => window.scrollTo({ top: to, behavior: 'instant' }))
    }

    measure()
    road.jump(along()) // start where the page already is
    const drop = setTimeout(() => road.lay(true), DROP_AFTER)
    const ro = new ResizeObserver(measure)
    ro.observe(sheet)
    ro.observe(stage)
    window.addEventListener('scroll', read, { passive: true })
    sheet.addEventListener('focusin', onFocus)
    return () => {
      clearTimeout(drop)
      road.stop()
      ro.disconnect()
      window.removeEventListener('scroll', read)
      sheet.removeEventListener('focusin', onFocus)
      wrap.style.height = ''
    }
  }, [on])

  const flip = () => {
    setWant((w) => {
      try { localStorage.setItem(ROAD_KEY, w ? 'off' : 'on') } catch { /* private mode: the choice lasts for this visit */ }
      return !w
    })
  }

  return (
    <div className={`pr${on ? ' pr--on' : ''}`} ref={wrapRef}>
      <div className="pr-stage" ref={stageRef}>
        <div className="pr-plane" ref={planeRef}>
          <div className="pr-sheet" ref={sheetRef}>{children}</div>
        </div>
        <div className="pr-fog" ref={fogRef} aria-hidden="true" />
      </div>
      {can && (
        <button type="button" className="pr-toggle" onClick={flip} aria-pressed={want} title={want ? 'Stand the page up to read it' : 'Lay the page flat and drive over it'}>
          <span className="pr-toggle__lamp" aria-hidden="true" />
          Road view
        </button>
      )}
    </div>
  )
}
