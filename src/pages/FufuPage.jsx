import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { comingProduct as fufu } from '../data/ourProducts.js'
import { facts, band, subjects, steps, rounds, parts, features, videos, kinds, ways, journey, numbers, glance, choices, hub, faq } from '../data/fufu.js'
import '../fufu.css'

// The page of fufu (/fufu): a learning console for young children, made with a
// partner company and on its way to market. The page is drawn, not
// photographed: the console, the keypad joystick, the slots and the cubes are
// built here from HTML and SVG after the real device, so that they can move.
//
//   FufuSet     the whole set. On the first screen it plays by itself; further
//               down the visitor plays: pick a cube, it hops into the slot,
//               the console answers.
//   Films       the partner's films of the real device: one player, a list
//               to choose from, and the parts of each film to jump to.
//   the rest    what children learn, how it works, a lesson step by step, the
//               parts, the facts, the classroom, questions, and whom to ask.

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

// true once the element has come into sight (`once`), or while it is in sight
function useInView(ref, { once = true, margin = '0px 0px -12% 0px' } = {}) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setSeen(true); if (once) obs.disconnect() } else if (!once) setSeen(false)
    }, { threshold: 0.12, rootMargin: margin })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, once, margin])
  return seen
}

// A part of the page that plays its entrance when it comes into sight.
export function Sect({ id, className = '', children }) {
  const ref = useRef(null)
  const seen = useInView(ref)
  return <section id={id} ref={ref} className={`fu-sect ${className}${seen ? ' is-in' : ''}`}>{children}</section>
}

/* ---------- drawings ---------- */

const TONES = ['coral', 'sky', 'sun', 'mint', 'grape']

function CatFace() {
  return (
    <svg className="fu-art fu-art--cat" viewBox="0 0 64 60" aria-hidden="true">
      <path className="a-fur" d="M12 26 14 6l15 11ZM52 26 50 6 35 17Z" />
      <path className="a-pink" d="M16 20l.8-8 6 4.6ZM48 20l-.8-8-6 4.6Z" />
      <circle className="a-fur" cx="32" cy="34" r="21" />
      <circle className="a-ink" cx="24.5" cy="31" r="2.7" />
      <circle className="a-ink" cx="39.5" cy="31" r="2.7" />
      <path className="a-pink" d="M29.6 37.4h4.8L32 40.2Z" />
      <path className="a-line" d="M32 40.4c-1.4 3.2-5.2 3.2-6.3.4M32 40.4c1.4 3.2 5.2 3.2 6.3.4M13 35l8 1.6M13 41l8-1M51 35l-8 1.6M51 41l-8-1" />
    </svg>
  )
}

function Apple({ x }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <path className="a-line a-line--stem" d="M0 8c0-3 1-5 3-6" />
      <path className="a-leaf" d="M2 6c1-4 5-5 8-4-1 4-5 5-8 4Z" />
      <path className="a-apple" d="M0 9c-9-4-13 2-12 9 1 7 6 11 12 9 6 2 11-2 12-9 1-7-3-13-12-9Z" />
    </g>
  )
}
function Apples() {
  return (
    <svg className="fu-art fu-art--apples" viewBox="0 0 190 44" aria-hidden="true">
      <g transform="translate(0 8)">
        {[16, 46].map((x) => <Apple key={x} x={x} />)}
        <path className="a-line a-line--plus" d="M71 17h12M77 11v12" />
        {[112, 142, 172].map((x) => <Apple key={x} x={x} />)}
      </g>
    </svg>
  )
}

function Seed({ grown }) {
  return (
    <svg className={`fu-art fu-art--seed${grown ? ' is-grown' : ''}`} viewBox="0 0 120 74" aria-hidden="true">
      <circle className="a-sun" cx="98" cy="16" r="9" />
      <path className="a-line a-line--rays" d="M98 1v4M98 27v4M83 16h4M109 16h4M87.5 5.5l2.8 2.8M105.7 23.7l2.8 2.8M108.5 5.5l-2.8 2.8M90.3 23.7l-2.8 2.8" />
      <path className="a-soil" d="M16 74c4-12 20-19 44-19s40 7 44 19Z" />
      <ellipse className="a-seed" cx="60" cy="60" rx="5" ry="3.4" />
      <path className="a-stem" d="M60 58V30" />
      <path className="a-leaf a-leaf--l" d="M60 40c-9 1-15-3-17-10 9-1 15 3 17 10Z" />
      <path className="a-leaf a-leaf--r" d="M60 33c9 1 15-3 17-10-9-1-15 3-17 10Z" />
      {[38, 52, 30].map((x, k) => <path key={x} className="a-drop" style={{ '--k': k }} d={`M${x} 8c3 4 4.4 6 4.4 8a4.4 4.4 0 0 1-8.8 0c0-2 1.4-4 4.4-8Z`} />)}
    </svg>
  )
}

const CUBE_ART = {
  water: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2.5c4.2 5.6 6.4 9 6.4 12a6.4 6.4 0 0 1-12.8 0c0-3 2.2-6.4 6.4-12Z" /></svg>,
  fire: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 2c.6 3.6 5.6 5.8 5.6 11.4a6.2 6.2 0 0 1-12.4 0c0-2.4 1-4.2 2.4-5.6.2 1.6.8 2.6 1.8 3.2C9.6 7.800 10.600 4.400 12.600 2Z" /></svg>,
  stone: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M2.800 17.800 5.600 10.200l5.200-4.600 6.800 1.600 3.600 6.600-1.800 5.200H5Z" /><path className="c-cut" d="M5.600 10.200 10 13l.800-7.400M10 13l5.600 1.200 2-7M15.600 14.200l3.800 4.800M10 13l-5 6" /></svg>,
  star: <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="m12 2.600 2.800 6 6.600.800-4.900 4.500 1.300 6.500L12 17.200l-5.800 3.200 1.300-6.500-4.900-4.500 6.600-.800Z" /></svg>,
}

// A cube: a white block with a coloured sticker.
export function Cube({ v, icon, tone, className = '', style, ...rest }) {
  const Tag = rest.onClick ? 'button' : 'span'
  return (
    <Tag className={`fu-cube fu-cube--${tone} ${className}`} style={style} {...(rest.onClick ? { type: 'button' } : {})} {...rest}>
      <span className="fu-cube__move">
        <span className="fu-cube__hop">
          <span className="fu-cube__face">{icon ? CUBE_ART[icon] : v}</span>
        </span>
      </span>
    </Tag>
  )
}

// The keypad joystick: four lights, the arrow pad, two round buttons, four option buttons.
function Keypad({ lit = false }) {
  return (
    <svg className={`fu-keypad${lit ? ' is-lit' : ''}`} viewBox="0 0 188 188" aria-hidden="true">
      <rect className="k-edge" x="3" y="9" width="182" height="176" rx="30" />
      <rect className="k-body" x="3" y="3" width="182" height="176" rx="30" />
      <rect className="k-dip" x="20" y="16" width="112" height="20" rx="10" />
      <circle className="k-led" cx="36" cy="26" r="4.6" />
      {[58, 80, 102].map((x) => <circle key={x} className="k-hole" cx={x} cy="26" r="2.6" />)}
      <circle className="k-dip" cx="70" cy="92" r="46" />
      <circle className="k-key" cx="70" cy="92" r="15" />
      <path className="k-key" d="M70 52l9 14H61ZM70 132l9-14H61ZM30 92l14-9v18ZM110 92l-14-9v18Z" />
      <circle className="k-key" cx="148" cy="72" r="15" />
      <path className="k-mark" d="M143 66v12M148 66.500v11l7-5.500Z" />
      <circle className="k-key" cx="148" cy="112" r="15" />
      <circle className="k-ring" cx="148" cy="112" r="6" />
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${18 + k * 39} 146)`}>
          <rect className="k-key" width="33" height="22" rx="8" />
          {Array.from({ length: k + 1 }, (_, d) => <circle key={d} className="k-hole" cx={16.5 + (d - k / 2) * 6} cy="11" r="1.7" />)}
        </g>
      ))}
    </svg>
  )
}

function Slot({ state = '', innerRef, children }) {
  return (
    <span className={`fu-slot${state ? ` is-${state}` : ''}`}>
      <span className="fu-slot__well" ref={innerRef}><i /><i /></span>
      {children}
    </span>
  )
}

function Console({ children, className = '' }) {
  return (
    <div className={`fu-console ${className}`}>
      <div className="fu-console__glass">{children}</div>
      <div className="fu-console__dots"><i /><i /><i /><i /></div>
    </div>
  )
}

function Confetti() {
  return (
    <span className="fu-confetti" aria-hidden="true">
      {Array.from({ length: 14 }, (_, k) => <i key={k} className={`is-${TONES[k % TONES.length]}`} style={{ '--a': `${k * 25.7 + 8}deg`, '--r': `${5.5 + (k % 3) * 1.6}em`, '--k': k }} />)}
    </span>
  )
}

/* ---------- the set: console, keypad joystick, slots, cubes ---------- */

const MSG = { fly: 'Reading the cube…', wrong: 'Not this one. Try again.', right: 'Well done!' }

function Screen({ round, phase, picked }) {
  const right = phase === 'right'
  const gap = (shown, open) => <i className={right ? 'is-set' : ''}>{right ? shown : open}</i>
  return (
    <div className={`fu-screen fu-screen--${round.id}`} data-phase={phase}>
      <div className="fu-screen__bar"><b>{round.ask}</b><span>{round.subject}</span></div>
      <div className="fu-screen__main" key={round.id}>
        {round.id === 'phonics' && <><CatFace /><p className="fu-word">C{gap('A', '_')}T</p></>}
        {round.id === 'maths' && <><Apples /><p className="fu-word fu-word--sum">2 + 3 = {gap('5', '?')}</p></>}
        {round.id === 'science' && <><Seed grown={right} /><p className="fu-word fu-word--line">A seed needs {gap('water', '…')}</p></>}
      </div>
      <div className="fu-screen__foot">
        <span className="fu-screen__slot">Slot 1 <b>{picked ?? '–'}</b></span>
        <span className="fu-screen__msg">{MSG[phase] || round.hint}</span>
      </div>
      {right && <Confetti />}
    </div>
  )
}

// auto: it plays by itself (the first screen); otherwise the visitor plays.
// onPhase(phase): told where the round is, for whoever explains it beside the set.
function FufuSet({ auto = false, onPhase }) {
  const [r, setR] = useState(0)
  const [pick, setPick] = useState(null) // which cube is out of the tray
  const [phase, setPhase] = useState('ask') // ask | fly | right | wrong | back
  const [move, setMove] = useState([0, 0])
  const root = useRef(null)
  const well = useRef(null)
  const homes = useRef([])
  const timers = useRef([])
  const inView = useInView(root, { once: false, margin: '0px' })
  const round = rounds[r]

  const later = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }
  const stop = () => { timers.current.forEach(clearTimeout); timers.current = [] }
  useEffect(() => stop, [])

  // from a cube's place in the tray to the slot
  const way = useCallback((i) => {
    const a = homes.current[i]?.getBoundingClientRect(), b = well.current?.getBoundingClientRect()
    return a && b ? [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2] : [0, 0]
  }, [])

  const next = useCallback((to) => {
    stop()
    setPhase('back')
    later(() => { setPick(null); setPhase('ask'); setR((x) => (to ?? x + 1) % rounds.length) }, 420)
  }, [])

  const choose = useCallback((i) => {
    if (phase !== 'ask') return
    stop()
    setMove(way(i)); setPick(i); setPhase('fly')
    const ok = round.cubes[i].v === round.answer
    later(() => {
      if (ok) { setPhase('right'); later(() => next(), auto ? 2600 : 4200) }
      else { setPhase('wrong'); later(() => { setPhase('back'); later(() => { setPick(null); setPhase('ask') }, 430) }, 950) }
    }, 620)
  }, [phase, round, auto, next, way])

  // by itself: the right cube, after a moment to read the question
  useEffect(() => {
    if (!auto || phase !== 'ask' || !inView || calm()) return
    const t = setTimeout(() => choose(round.cubes.findIndex((c) => c.v === round.answer)), 1900)
    return () => clearTimeout(t)
  }, [auto, phase, inView, round, choose])

  useEffect(() => { onPhase?.(phase) }, [phase, onPhase])

  // the cube stays on its slot when the page is resized
  useEffect(() => {
    if (pick === null) return
    const fit = () => setMove(way(pick))
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [pick, way])

  const out = phase === 'fly' || phase === 'right' || phase === 'wrong'
  const picked = pick !== null && out ? round.cubes[pick].v : null
  return (
    <div className={`fu-set${auto ? ' fu-set--auto' : ''}`} data-phase={phase} ref={root} aria-hidden={auto || undefined}>
      <Console>
        <Screen round={round} phase={phase} picked={phase === 'fly' ? null : picked} />
      </Console>
      <div className="fu-desk">
        <Keypad lit={out} />
        <div className="fu-slots">
          {[0, 1, 2, 3].map((k) => <Slot key={k} innerRef={k === 0 ? well : null} state={k === 0 && (phase === 'right' || phase === 'wrong') ? phase : ''} />)}
        </div>
      </div>
      <div className="fu-tray" key={round.id}>
        {round.cubes.map((c, i) => (
          <span key={c.v} className="fu-tray__home" ref={(el) => { homes.current[i] = el }} style={{ '--i': i }}>
            <Cube
              v={c.v} icon={c.icon} tone={TONES[(r * 2 + i) % TONES.length]}
              className={pick === i && out ? 'is-out' : ''}
              style={pick === i && out ? { '--dx': `${move[0]}px`, '--dy': `${move[1]}px` } : undefined}
              {...(auto ? {} : { onClick: () => choose(i), 'aria-label': `Cube ${c.v}`, disabled: phase !== 'ask' })}
            />
          </span>
        ))}
      </div>
      {!auto && (
        <div className="fu-set__bar">
          <div className="fu-set__rounds" role="group" aria-label="Rounds">
            {rounds.map((x, k) => (
              <button key={x.id} type="button" className={k === r ? 'is-on' : ''} aria-pressed={k === r} onClick={() => next(k)}>{x.subject}</button>
            ))}
          </div>
          <p className="fu-set__say" aria-live="polite">{MSG[phase] || round.hint}</p>
        </div>
      )}
    </div>
  )
}

/* ---------- small moving pictures for the cards ---------- */

function SubjectArt({ id }) {
  if (id === 'phonics') {
    return (
      <div className="fu-mini fu-mini--phonics" aria-hidden="true">
        {['a', 'b', 'c'].map((v, k) => <Cube key={v} v={v} tone={TONES[k]} style={{ '--i': k }} />)}
        <svg className="fu-mini__sound" viewBox="0 0 40 60"><path d="M6 20a14 14 0 0 1 0 20M16 12a26 26 0 0 1 0 36M26 4a38 38 0 0 1 0 52" /></svg>
      </div>
    )
  }
  if (id === 'maths') {
    return (
      <div className="fu-mini fu-mini--maths" aria-hidden="true">
        <Cube v="1" tone="sky" style={{ '--i': 0 }} /><b>+</b><Cube v="2" tone="grape" style={{ '--i': 1 }} /><b>=</b><Cube v="3" tone="sun" style={{ '--i': 2 }} />
      </div>
    )
  }
  return (
    <div className="fu-mini fu-mini--science" aria-hidden="true">
      <Seed grown />
    </div>
  )
}

function PartArt({ id }) {
  if (id === 'console') {
    return (
      <Console className="fu-console--mini">
        <div className="fu-boot">
          <b>fufu</b>
          {['cube slots', 'sound + mic', 'lessons loaded'].map((t, k) => <span key={t} style={{ '--i': k }}>{t}<i>✓</i></span>)}
        </div>
      </Console>
    )
  }
  if (id === 'keypad') return <Keypad lit />
  if (id === 'slots') {
    return (
      <div className="fu-slots fu-slots--mini">
        <Slot /><Slot><Cube v="A" tone="coral" className="fu-cube--drop" /></Slot><Slot />
      </div>
    )
  }
  return (
    <div className="fu-pile">
      <Cube v="7" tone="sky" style={{ '--i': 0 }} /><Cube icon="star" v="star" tone="sun" style={{ '--i': 1 }} /><Cube v="A" tone="coral" style={{ '--i': 2 }} />
    </div>
  )
}

const FEATURE_ART = {
  four: (
    <svg viewBox="0 0 64 48"><rect className="f-fill" x="20" y="14" width="24" height="16" rx="4" />
      {[[9, 12], [55, 12], [9, 36], [55, 36]].map(([x, y], k) => <circle key={k} className={`f-dot f-dot--${k}`} cx={x} cy={y} r="6" />)}
    </svg>
  ),
  offline: <svg viewBox="0 0 64 48"><path className="f-line" d="M12 20a30 30 0 0 1 40 0M19 28a20 20 0 0 1 26 0M26 36a10 10 0 0 1 12 0" /><path className="f-line f-line--cut" d="M14 44 50 6" /></svg>,
  language: <span className="f-langs">{['A', 'अ', 'ಅ', 'அ'].map((c, k) => <i key={c} style={{ '--i': k }}>{c}</i>)}</span>,
  teacher: <svg viewBox="0 0 64 48"><path className="f-line" d="M8 42h48" />{[[14, 18], [28, 28], [42, 10]].map(([x, h], k) => <rect key={x} className="f-bar" style={{ '--i': k }} x={x} y={40 - h} width="9" height={h} rx="3" />)}</svg>,
  grades: <svg viewBox="0 0 64 48"><path className="f-fill" d="M18 6h20l10 10v24a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4Z" /><path className="f-cut" d="M22 6v9M28 6v9M34 6v9" /><text className="f-text" x="31" y="36" textAnchor="middle">1–5</text></svg>,
  senses: (
    <svg viewBox="0 0 64 48">
      <path className="f-line" d="M6 26c5-8 15-8 20 0-5 8-15 8-20 0Z" /><circle className="f-dotfill" cx="16" cy="26" r="3.200" />
      <path className="f-line" d="M38 32c-3-3-4-7-2-11a9 9 0 0 1 17 4c0 5-5 6-5 10a5 5 0 0 1-8 2" />
      <path className="f-line f-line--thin" d="M41 24a4 4 0 0 1 7 1" />
    </svg>
  ),
}

/* ---------- the films ---------- */

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

// One player for all films. Nothing of a film is fetched before the visitor asks for it (preload="none"):
// the page stays light, however long the films are.
// Shared with the SoCo page: `list` is the films to show, the first one is the main film.
export function Films({ list = videos }) {
  const [n, setN] = useState(0) // which film
  const [started, setStarted] = useState(false)
  const [chap, setChap] = useState(0) // the part of the film that is playing
  const ref = useRef(null)
  const wish = useRef(false) // play as soon as the newly chosen film is there
  const film = list[n]

  const seek = (at) => {
    const v = ref.current
    if (!v) return
    v.currentTime = at
    v.play().catch(() => {})
  }
  const pick = (k) => {
    if (k === n) { seek(ref.current?.currentTime || 0); return }
    wish.current = true
    setStarted(false); setChap(0); setN(k)
  }
  useEffect(() => {
    if (!wish.current) return
    wish.current = false
    ref.current?.play().catch(() => {})
  }, [n])
  const onTime = (e) => {
    const t = e.currentTarget.currentTime
    let k = 0
    while (k + 1 < film.chapters.length && film.chapters[k + 1][0] <= t + 0.25) k++
    setChap(k)
  }

  return (
    <div className="fu-films fu-in">
      <div className="fu-films__main">
        <div className="fu-player">
          <video
            key={film.id} ref={ref} src={film.src} poster={film.poster} controls preload="none" playsInline aria-label={film.title}
            onPlay={() => setStarted(true)} onTimeUpdate={onTime}
          />
          {!started && (
            <button type="button" className="fu-play" onClick={() => seek(0)} aria-label={`Play the film: ${film.title}`}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.900l11.400-6.800a1 1 0 0 0 0-1.800L9.500 4.300A1 1 0 0 0 8 5.200Z" /></svg>
            </button>
          )}
        </div>
        <div className="fu-films__now">
          <h3>{film.title}<span>{film.length}</span>{n === 0 && list.length > 1 && <em>Main film</em>}</h3>
          <p>{film.text}</p>
        </div>
        <ol className="fu-chapters" aria-label="Jump to a part of the film">
          {film.chapters.map(([at, name], k) => (
            <li key={at}>
              <button type="button" className={started && k === chap ? 'is-on' : ''} onClick={() => seek(at)}><b>{clock(at)}</b>{name}</button>
            </li>
          ))}
        </ol>
      </div>
      {list.length > 1 && <h3 className="fu-films__more">{n === 0 ? 'More films from the workbench' : 'More films'}</h3>}
      {list.length > 1 && <ul className="fu-filmlist">
        {list.map((f, k) => k === n ? null : (
          <li key={f.id}>
            <button type="button" className={`fu-film${k === n ? ' is-on' : ''}`} onClick={() => pick(k)} aria-pressed={k === n}>
              <span className="fu-film__pic"><img src={f.poster} alt="" loading="lazy" width="160" height="90" /><i>{f.length}</i></span>
              <span className="fu-film__text"><b>{f.title}</b><span>{f.text}</span></span>
            </button>
          </li>
        ))}
      </ul>}
    </div>
  )
}

/* ---------- a lesson, step by step ---------- */

// What the console shows at a step, drawn small.
function Shot({ s }) {
  return (
    <span className={`fu-shot${s.good ? ' is-good' : ''}`} aria-hidden="true">
      <span className="fu-shot__glass">
        <b>{s.title}</b>
        {s.rows && <span className={`fu-shot__rows${s.wide ? ' is-wide' : ''}`}>{s.rows.map((r, k) => <i key={r} className={k === s.on ? 'is-on' : ''}>{r}</i>)}</span>}
        {s.sound && <svg className="fu-shot__sound" viewBox="0 0 40 20"><path d="M3 10h2M9 6v8M15 3v14M21 7v6M27 4v12M33 8v4M38 10h0" /></svg>}
        {s.picture && <span className="fu-shot__pic"><Seed grown /></span>}
        {s.word && <span className="fu-shot__word">{s.word.split('').map((c, k) => <i key={k} className={c === '_' ? 'is-gap' : ''}>{c === '_' ? '' : c}</i>)}</span>}
      </span>
      <span className="fu-shot__holes"><i /><i /><i /><i /></span>
    </span>
  )
}

/* ---------- small drawings for the design choices ---------- */

const CHOICE_ART = {
  touch: <svg viewBox="0 0 64 48"><rect className="c-line" x="8" y="7" width="48" height="30" rx="6" /><circle className="c-fill" cx="32" cy="22" r="5" /><path className="c-line" d="M22 43h20" /><path className="c-line c-line--cut" d="M14 42 50 4" /></svg>,
  ink: <svg viewBox="0 0 64 48"><rect className="c-line" x="10" y="5" width="44" height="38" rx="6" /><path className="c-line c-line--thin" d="M18 15h28M18 23h28M18 31h17" /></svg>,
  dots: (
    <svg viewBox="0 0 64 48">
      {[0, 1, 2, 3].map((k) => (
        <g key={k} transform={`translate(${3 + k * 15} 15)`}>
          <rect className="c-line c-line--thin" width="13" height="18" rx="5" />
          {Array.from({ length: k + 1 }, (_, d) => <circle key={d} className="c-fill" cx={6.5 + (d - k / 2) * 2.9} cy="9" r="1.25" />)}
        </g>
      ))}
    </svg>
  ),
  ears: <svg viewBox="0 0 64 48"><path className="c-line" d="M14 30v-6a18 18 0 0 1 36 0v6" /><rect className="c-fill" x="8" y="27" width="11" height="16" rx="5" /><rect className="c-fill" x="45" y="27" width="11" height="16" rx="5" /></svg>,
  cube: <span className="c-face">{['A', 'अ', 'ಅ'].map((c) => <i key={c}>{c}</i>)}</span>,
  chain: <svg viewBox="0 0 64 48">{[2, 21, 40].map((x, k) => <rect key={x} className={`c-line${k === 2 ? ' c-line--dash' : ''}`} x={x} y="13" width="20" height="22" rx="6" />)}<path className="c-line c-line--thin" d="M50 19v10M45 24h10" /><circle className="c-fill" cx="9" cy="28" r="1.6" /><circle className="c-fill" cx="15" cy="28" r="1.6" /><circle className="c-fill" cx="28" cy="28" r="1.6" /><circle className="c-fill" cx="34" cy="28" r="1.6" /></svg>,
  pencil: <svg viewBox="0 0 64 48"><path className="c-line" d="M8 40 18 8h34l-10 32Z" /><path className="c-line c-line--pencil" d="M40 44 58 14" /><path className="c-fill" d="m58 14 3.400-7-6.600 4.400Z" /><path className="c-line c-line--thin" d="M4 44h56" /></svg>,
  power: <svg viewBox="0 0 64 48"><rect className="c-line" x="6" y="12" width="46" height="24" rx="7" /><path className="c-line" d="M57 20v8" /><rect className="c-fill c-charge" x="11" y="17" width="36" height="14" rx="3.500" /></svg>,
}

// The fufu sets around the teacher's laptop: where each stands, from the middle, in em.
const HUB = [[-11.500, -5.600], [0, -7.800], [11.500, -5.600], [-11.500, 5.600], [0, 7.800], [11.500, 5.600]]
function HubMap() {
  return (
    <div className="fu-hubmap" aria-hidden="true">
      {HUB.map(([x, y], k) => (
        <Fragment key={k}>
          <span className="fu-hubmap__link" style={{ '--len': `${Math.hypot(x, y).toFixed(2)}em`, '--a': `${((Math.atan2(y, x) * 180) / Math.PI).toFixed(1)}deg`, '--k': k }}><i /></span>
          <span className="fu-hubmap__set" style={{ '--x': `${x}em`, '--y': `${y}em`, '--k': k }}>
            <b />
            {TONES.slice(0, 4).map((t) => <i key={t} className={`is-${t}`} />)}
          </span>
        </Fragment>
      ))}
      <span className="fu-hubmap__laptop"><b /><i /></span>
      <span className="fu-hubmap__cloud">
        <svg viewBox="0 0 48 30"><path d="M13 25a8 8 0 0 1-1-16 11 11 0 0 1 21-2 9 9 0 0 1 2 18Z" /><path className="is-cut" d="M9 28 40 3" /></svg>
        No internet needed
      </span>
    </div>
  )
}

// The parts of the page, for the small menu that travels along.
const MENU = [['fufu-watch', 'Films'], ['fufu-learn', 'Subjects'], ['fufu-try', 'Try it'], ['fufu-lesson', 'A lesson'], ['fufu-set', 'The set'], ['fufu-facts', 'Facts'], ['fufu-class', 'Classroom'], ['fufu-faq', 'Questions']]

// What floats on the first screen: [what, tone, left %, top %, size, how far it moves with the pointer].
const FLOAT = [
  ['A', 'coral', 4, 20, 1, 22], ['3', 'sky', 45, 11, 0.8, 34], ['star', 'sun', 93, 13, 0.9, 26],
  ['b', 'mint', 49, 88, 0.9, 18], ['+', 'grape', 95, 80, 0.8, 38], ['7', 'sun', 2, 84, 0.85, 28],
]

export default function FufuPage() {
  const hero = useRef(null)
  const [phase, setPhase] = useState('ask')
  const step = phase === 'ask' || phase === 'back' ? 0 : phase === 'fly' ? 1 : 2

  // the floating cubes move a little with the pointer
  useEffect(() => {
    const el = hero.current
    if (!el || calm() || !window.matchMedia('(pointer: fine)').matches) return
    let raf = 0, x = 0, y = 0
    const onMove = (e) => {
      x = e.clientX / window.innerWidth - 0.5; y = e.clientY / window.innerHeight - 0.5
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--px', x.toFixed(3)); el.style.setProperty('--py', y.toFixed(3)) })
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => { window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])

  // the parts of the page that are out of sight stand still (data-off: fufu.css stops their animations)
  const page = useRef(null)
  useEffect(() => {
    const root = page.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((entries) => { for (const e of entries) e.target.toggleAttribute('data-off', !e.isIntersecting) }, { rootMargin: '120px 0px' })
    root.querySelectorAll('.fu-hero, .fu-band, .fu-sect').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  // the small menu shows which part of the page is being read
  const [here, setHere] = useState('')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setHere(e.target.id) }, { rootMargin: '-45% 0px -50% 0px' })
    MENU.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  const go = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }) }
  const call = <a className="fu-btn fu-btn--call" href={`tel:${fufu.contact.tel}`}><PhoneMark />{fufu.contact.phone}</a>

  return (
    <div className="fu" ref={page}>
      <a className="fu-pill" href="#fufu-enquire" onClick={go('fufu-enquire')}><i />Enquire</a>

      {/* ---------- first screen ---------- */}
      <header className="fu-hero" ref={hero}>
        <div className="fu-hero__sky" aria-hidden="true">
          <span className="fu-blob fu-blob--sun" /><span className="fu-blob fu-blob--mint" /><span className="fu-blob fu-blob--pink" />
          {FLOAT.map(([v, tone, x, y, s, d], k) => (
            <span key={k} className="fu-float" style={{ left: `${x}%`, top: `${y}%`, '--s': s, '--d': d, '--k': k }}>
              <Cube v={v} icon={v === 'star' ? 'star' : undefined} tone={tone} />
            </span>
          ))}
        </div>
        <div className="fu-wrap fu-hero__grid">
          <div className="fu-hero__text">
            <p className="fu-badge"><i />{fufu.status}</p>
            <p className="fu-logo" aria-label="fufu">
              {'fufu'.split('').map((c, k) => <span key={k} style={{ '--i': k }} aria-hidden="true">{c}</span>)}
              <svg className="fu-logo__line" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true"><path d="M4 14c30-14 52 12 82 0s52-12 82 0 52 12 82 0 30-8 46-4" /></svg>
            </p>
            <h1 className="fu-h1">Learning that fits in <span className="fu-mark">little hands.</span></h1>
            <p className="fu-lead">
              fufu is a learning console for young children. They pick up a cube, drop it in a slot, listen and answer.
              Phonics, maths and science, learned by hand.
            </p>
            <div className="fu-cta">
              <a className="fu-btn fu-btn--main" href="#fufu-enquire" onClick={go('fufu-enquire')}>Enquire now</a>
              <a className="fu-btn fu-btn--ghost" href="#fufu-watch" onClick={go('fufu-watch')}><span className="fu-btn__play" aria-hidden="true" />Watch the 6-minute film</a>
            </div>
            <ul className="fu-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
            <p className="fu-with">In collaboration with <b>{fufu.partner}</b></p>
          </div>
          <div className="fu-hero__set"><FufuSet auto /></div>
        </div>
      </header>

      {/* ---------- a band of words ---------- */}
      <div className="fu-band" aria-hidden="true">
        <div className="fu-band__run">
          {[0, 1, 2, 3].map((n) => band.map((w, k) => <span key={`${n}${w}`}><i className={`is-${TONES[k % TONES.length]}`} />{w}</span>))}
        </div>
      </div>

      {/* ---------- the small menu of the page ---------- */}
      <nav className="fu-nav" aria-label="On this page">
        {MENU.map(([id, name]) => <a key={id} href={`#${id}`} className={here === id ? 'is-on' : ''} onClick={go(id)}>{name}</a>)}
      </nav>

      {/* ---------- the films ---------- */}
      <Sect id="fufu-watch" className="fu-watch">
        <div className="fu-wrap">
          <p className="fu-eyebrow">See it working</p>
          <h2 className="fu-h2">Watch fufu <span className="fu-mark">in action.</span></h2>
          <Films />
          <p className="fu-note">The films show working prototypes. The finished fufu is on its way to market.</p>
        </div>
      </Sect>

      {/* ---------- what children learn ---------- */}
      <Sect id="fufu-learn" className="fu-learn">
        <div className="fu-wrap">
          <p className="fu-eyebrow">What children learn</p>
          <h2 className="fu-h2">Three subjects. <span className="fu-mark">One pair of hands.</span></h2>
          <div className="fu-subjects">
            {subjects.map((s, k) => (
              <article key={s.id} className={`fu-subject fu-subject--${s.id}`} style={{ '--i': k }}>
                <SubjectArt id={s.id} />
                <h3>{s.name}</h3>
                <p className="fu-subject__line">{s.line}</p>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
          <p className="fu-kinds fu-in"><b>In every course</b>{kinds.map((k, n) => <span key={k} className={`is-${TONES[n % TONES.length]}`}>{k}</span>)}</p>
          <ul className="fu-ways">
            {ways.map((w, k) => <li key={w.id} className="fu-way fu-in" style={{ '--i': k }}><h3>{w.name}</h3><p>{w.text}</p></li>)}
          </ul>
        </div>
      </Sect>

      {/* ---------- how it works: the visitor plays ---------- */}
      <Sect id="fufu-try" className="fu-try">
        <div className="fu-wrap fu-try__grid">
          <div className="fu-try__text">
            <p className="fu-eyebrow">How it works</p>
            <h2 className="fu-h2">Pick. Drop. <span className="fu-mark">Learn.</span></h2>
            <p className="fu-lead">Try a round yourself: choose a cube and see what the console says.</p>
            <ol className="fu-steps">
              {steps.map((s, k) => (
                <li key={s.name} className={`fu-step${k === step ? ' is-on' : ''}`} style={{ '--i': k }}>
                  <span className="fu-steps__n">{k + 1}</span>
                  <div><h3>{s.name}</h3><p>{s.text}</p></div>
                </li>
              ))}
            </ol>
            <p className="fu-note">A small game made for this page. On the real fufu, children hold real cubes.</p>
          </div>
          <div className="fu-try__set"><FufuSet onPhase={setPhase} /></div>
        </div>
      </Sect>

      {/* ---------- a lesson, step by step ---------- */}
      <Sect id="fufu-lesson" className="fu-lesson">
        <div className="fu-wrap">
          <p className="fu-eyebrow">A lesson, step by step</p>
          <h2 className="fu-h2">From switch-on to <span className="fu-mark">well done.</span></h2>
          <p className="fu-swipe" aria-hidden="true">Swipe through the steps <span>→</span></p>
          <ol className="fu-path">
            {journey.map((j, k) => (
              <li key={j.name} className="fu-stop fu-in" style={{ '--i': k }}>
                <Shot s={j.screen} />
                <span className="fu-stop__n">{k + 1}</span>
                <h3>{j.name}</h3>
                <p>{j.text}</p>
              </li>
            ))}
            <li className="fu-stop fu-stop--more fu-in" style={{ '--i': journey.length }}>
              <h3>See all of it on the real device</h3>
              <p>The second film walks through these steps, one by one.</p>
              <a className="fu-btn fu-btn--main" href="#fufu-watch" onClick={go('fufu-watch')}><span className="fu-btn__play" aria-hidden="true" />Go to the films</a>
            </li>
          </ol>
        </div>
      </Sect>

      {/* ---------- the parts ---------- */}
      <Sect id="fufu-set" className="fu-parts">
        <div className="fu-wrap">
          <p className="fu-eyebrow">What is in the set</p>
          <h2 className="fu-h2">Four parts that work <span className="fu-mark">as one.</span></h2>
          <div className="fu-partgrid">
            {parts.map((p, k) => (
              <article key={p.id} className={`fu-part fu-part--${p.id}`} style={{ '--i': k }}>
                <div className="fu-part__art" aria-hidden="true"><PartArt id={p.id} /></div>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- the facts ---------- */}
      <Sect id="fufu-facts" className="fu-spec">
        <div className="fu-wrap">
          <p className="fu-eyebrow">fufu at a glance</p>
          <h2 className="fu-h2">The facts, <span className="fu-mark">all in one place.</span></h2>
          <ul className="fu-numbers">
            {numbers.map((x, k) => (
              <li key={x.unit} className={`fu-number fu-in is-${TONES[k % TONES.length]}`} style={{ '--i': k }}>
                <b>{x.n}</b><span>{x.unit}</span><p>{x.text}</p>
              </li>
            ))}
          </ul>
          <dl className="fu-glance fu-in">
            {glance.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <h3 className="fu-h3 fu-in">Small things, <span className="fu-mark">thought through.</span></h3>
          <ul className="fu-choices">
            {choices.map((c, k) => (
              <li key={c.id} className={`fu-choice fu-choice--${c.id} fu-in is-${TONES[k % TONES.length]}`} style={{ '--i': k }}>
                <span className="fu-choice__art" aria-hidden="true">{CHOICE_ART[c.id]}</span>
                <h4>{c.name}</h4>
                <p>{c.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </Sect>

      {/* ---------- for the classroom ---------- */}
      <Sect id="fufu-class" className="fu-class">
        <div className="fu-wrap">
          <p className="fu-eyebrow">For schools and teachers</p>
          <h2 className="fu-h2">Made for a <span className="fu-mark">real classroom.</span></h2>
          <div className="fu-hub fu-in">
            <HubMap />
            <ul className="fu-hub__list">
              {hub.map((h) => (
                <li key={h.name} className={h.soon ? 'is-soon' : ''}>
                  <h3>{h.name}{h.soon && <em>Being built</em>}</h3>
                  <p>{h.text}</p>
                </li>
              ))}
            </ul>
          </div>
          <div className="fu-features">
            {features.map((f, k) => (
              <article key={f.id} className={`fu-feature fu-feature--${f.id}`} style={{ '--i': k }}>
                <span className="fu-feature__art" aria-hidden="true">{FEATURE_ART[f.id]}</span>
                <h3>{f.name}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- questions ---------- */}
      <Sect id="fufu-faq" className="fu-faq">
        <div className="fu-wrap">
          <p className="fu-eyebrow">Questions and answers</p>
          <h2 className="fu-h2">Good to <span className="fu-mark">know.</span></h2>
          {/* two columns that keep their questions: nothing jumps across when an answer opens */}
          <div className="fu-qs">
            {[faq.slice(0, Math.ceil(faq.length / 2)), faq.slice(Math.ceil(faq.length / 2))].map((half, h) => (
              <div key={h}>
                {half.map((f, k) => (
                  <details key={f.q} className="fu-q fu-in" name="fufu-faq" style={{ '--i': k }} open={h === 0 && k === 0}>
                    <summary>{f.q}<i aria-hidden="true" /></summary>
                    <p>{f.a}</p>
                  </details>
                ))}
              </div>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- whom to ask ---------- */}
      <Sect id="fufu-enquire" className="fu-ask">
        <div className="fu-wrap">
          <div className="fu-askcard">
            <div className="fu-askcard__cubes" aria-hidden="true">
              {'SOON'.split('').map((c, k) => <Cube key={k} v={c} tone={TONES[k]} style={{ '--i': k }} />)}
            </div>
            <p className="fu-badge fu-badge--light"><i />{fufu.status}</p>
            <h2 className="fu-h2">Want fufu in your school?</h2>
            <p className="fu-lead">fufu is on its way to market. Talk to us about your school, learning centre or programme.</p>
            <div className="fu-askcard__who">
              <span>For enquiries</span>
              <b>{fufu.contact.name}</b>
              {call}
            </div>
            <p className="fu-with">fufu is made in collaboration with <b>{fufu.partner}</b></p>
          </div>
        </div>
      </Sect>
    </div>
  )
}

export function PhoneMark() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="M6.500 3.500h3l1.500 4.500-2 1.500a12 12 0 0 0 5.500 5.500l1.500-2 4.500 1.500v3a2 2 0 0 1-2.200 2A16.500 16.500 0 0 1 4.500 5.700a2 2 0 0 1 2-2.200Z" />
    </svg>
  )
}
