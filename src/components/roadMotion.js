// The motion of the "page road" theme: the page drops flat on the ground and
// we drive over it. Shared by RoadPage.jsx (the service pages) and
// RoadSlide.jsx (the Services map on the home page).
//
// One plane (the road, with the page lying on it) is tilted back about the
// bottom edge of the screen and slid along itself by the distance driven:
//   lay(true)   the page drops flat: a spring, with a small bounce as it lands
//   lay(false)  the page stands up again, without a bounce
//   drive(px)   how far along the page we should be: the plane follows a
//               little softly, as a car does, and lies flatter the faster we go
// It draws only while something moves.

export const ROAD_KEY = 'tr-road-view' // localStorage: 'off' = the visitor asked for pages that stand up
export const roadWanted = () => { try { return localStorage.getItem(ROAD_KEY) !== 'off' } catch { return true } }

const REST = 50 // degrees the page lies back when we stand still (seen from a high seat, easy to read)
const DRIVE = 63 // degrees at full speed: the view drops and the page lies flatter
const FULL_SPEED = 2800 // px per second that counts as full speed

export const ease = (x) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t) }

// plane: the element to tilt and slide.
// fades: [element, degrees] pairs: each element fades in as the page tilts and
// is fully shown once the tilt reaches that many degrees (haze, ground and so on).
// onDraw(tilt, s, speed): called with every frame drawn, for things that stand on the road.
export function createRoad(plane, fades = [], onDraw = null) {
  // s: how far we have driven (px along the page); goal: where we should be
  const st = { s: 0, goal: 0, tilt: 0, turn: 0, speed: 0, flat: false, landed: false, last: 0, raf: 0 }

  const draw = () => {
    // upright and at the start: no transform at all, so the page is drawn exactly as it is without the theme
    plane.style.transform = st.tilt || st.s ? `rotateX(${st.tilt.toFixed(3)}deg) translateY(${st.s.toFixed(2)}px)` : ''
    for (const [el, deg] of fades) el.style.opacity = ease(st.tilt / deg).toFixed(3)
    if (onDraw) onDraw(st.tilt, st.s, st.speed)
  }
  const frame = (now) => {
    st.raf = 0
    const dt = Math.min(0.05, Math.max(0.001, (now - st.last) / 1000))
    st.last = now
    // drive
    const before = st.s
    st.s += (st.goal - st.s) * (1 - Math.exp(-dt / 0.085))
    if (Math.abs(st.goal - st.s) < 0.05) st.s = st.goal
    st.speed += (Math.abs(st.s - before) / dt - st.speed) * (1 - Math.exp(-dt / 0.14))
    // tilt
    if (!st.flat) {
      // the page stands up and stops dead: a spring with no bounce
      st.landed = false
      st.turn += (-110 * st.tilt - 21 * st.turn) * dt
      st.tilt += st.turn * dt
      if (st.tilt < 0.03) { st.tilt = 0; st.turn = 0 }
    } else if (!st.landed) {
      // the page falls and settles: a spring with a little bounce
      st.turn += (72 * (REST - st.tilt) - 7.6 * st.turn) * dt
      st.tilt += st.turn * dt
      if (Math.abs(REST - st.tilt) < 0.04 && Math.abs(st.turn) < 0.4) { st.tilt = REST; st.turn = 0; st.landed = true }
    } else {
      const to = REST + (DRIVE - REST) * ease(st.speed / FULL_SPEED)
      st.tilt += (to - st.tilt) * (1 - Math.exp(-dt / (to > st.tilt ? 0.18 : 0.6))) // drops fast, rises slowly
    }
    draw()
    const still = st.s === st.goal && st.speed < 1 && (st.flat ? st.landed && Math.abs(st.tilt - REST) < 0.02 : st.tilt === 0)
    if (!still) st.raf = requestAnimationFrame(frame)
  }
  const kick = () => { if (!st.raf) { st.last = performance.now(); st.raf = requestAnimationFrame(frame) } }

  return {
    lay(flat) { if (st.flat !== flat) { st.flat = flat; kick() } },
    drive(goal) { if (st.goal !== goal) { st.goal = goal; kick() } },
    // be there at once, with no motion (where the page already is when the theme starts)
    jump(goal) { st.s = st.goal = goal; draw() },
    stop() {
      cancelAnimationFrame(st.raf)
      st.raf = 0
      plane.style.transform = ''
      for (const [el] of fades) el.style.opacity = ''
    },
  }
}
