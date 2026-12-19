import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon.jsx'
import { services } from '../data/services.js'
import { solutions } from '../data/solutions.js'
import { caseStudies } from '../data/caseStudies.js'
import { ourProducts, partnerProducts } from '../data/ourProducts.js'
import { pillars } from '../data/about.js'
import { processSteps } from '../data/process.js'
import '../home.css'

// The home page (/): the whole company on one long page. Its idea is the
// "signal path": how a product travels from a circuit board to the cloud.
//
//   first screen  a live schematic: traces draw themselves, and pulses of data
//                 run from the sensors and the board, through the firmware, to
//                 the cloud, AI and the apps. A soft light follows the pointer.
//   services      the five disciplines as an explorer: one at a time, moving on
//                 by itself (a bar shows when), its services beside it.
//   solutions     tiles with a light that follows the pointer.
//   work          the case studies on a row that slides.
//   products, about (the mission lights up word by word), how we work (a line
//   that fills as the page scrolls), contact.
//
// Brand navy and green only; Plus Jakarta Sans for headings, Inter for text.
// Everything moves only for people who have not asked for less motion. All
// styles are in home.css, under .co. The parts keep the ids the old slides
// had (#services, #solutions, …), so links like /services still land on them.

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const AREAS = [
  { key: 'prod', name: 'Product Engineering', icon: 'blueprint', line: 'From the first sketch to a product that is ready to manufacture.' },
  { key: 'iot', name: 'IoT & Embedded Engineering', icon: 'chip', line: 'Boards, firmware and connected devices that work in the field.' },
  { key: 'sw', name: 'Software Engineering', icon: 'code', line: 'Web, mobile and SaaS products that your users rely on.' },
  { key: 'cloud', name: 'Cloud & DevOps', icon: 'cloud', line: 'Infrastructure that scales, deploys and stays up.' },
  { key: 'ai', name: 'AI & Data Intelligence', icon: 'ai', line: 'Practical AI that predicts, assists and automates.' },
].map((a) => ({ ...a, list: services.filter((s) => s.category === a.name) }))

const MENU = [['services', 'Services'], ['solutions', 'Solutions'], ['work', 'Work'], ['products', 'Products'], ['about', 'About']]
const WORDS = ['connected devices', 'embedded firmware', 'cloud platforms', 'AI products', 'web and mobile apps']
const STATS = [
  { n: AREAS.length, label: 'Engineering disciplines' },
  { n: services.length, label: 'Specialist services' },
  { n: solutions.length, label: 'Industry solutions' },
  { n: 1, label: 'Team, from idea to launch' },
]
const CONTACT = [
  { label: 'Call us', value: '+91 73958 81708', href: 'tel:+917395881708', icon: 'phone' },
  { label: 'WhatsApp', value: '+91 91504 11708', href: 'https://wa.me/919150411708', icon: 'whatsapp', ext: true },
  { label: 'Email', value: 'info@trinovtech.in', href: 'mailto:info@trinovtech.in', icon: 'mail' },
]
const TURN_MS = 7000 // the services explorer moves on to the next discipline after this long

// true once the element has come into sight
function useSeen(ref, margin = '0px 0px -10% 0px') {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setSeen(true); return }
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); obs.disconnect() } }, { threshold: 0.08, rootMargin: margin })
    obs.observe(el)
    return () => obs.disconnect()
  }, [ref, margin])
  return seen
}

// A part of the page: what is marked .co-in inside it rises into place once it comes into sight.
function Band({ id, className = '', children }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  return <section id={id} ref={ref} className={`co-band ${className}${seen ? ' is-in' : ''}`}>{children}</section>
}

function Head({ kicker, title, lead, light }) {
  return (
    <div className="co-head">
      <div>
        <p className={`co-kicker co-in${light ? ' co-kicker--light' : ''}`}>{kicker}</p>
        <h2 className="co-h2 co-in" style={{ '--i': 1 }}>{title}</h2>
      </div>
      {lead && <p className="co-lead co-in" style={{ '--i': 2 }}>{lead}</p>}
    </div>
  )
}

// A number that counts up to its value once it is in sight.
function Count({ to }) {
  const ref = useRef(null)
  const seen = useSeen(ref)
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!seen) return
    if (calm()) { setN(to); return }
    let raf = 0
    const t0 = performance.now(), ms = 1400
    const tick = (now) => {
      const k = Math.min(1, (now - t0) / ms)
      setN(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [seen, to])
  return <span ref={ref}>{String(n).padStart(2, '0')}</span>
}

// The words of the hero's lead that take turns.
function Turning() {
  const [k, setK] = useState(0)
  useEffect(() => {
    if (calm()) return
    const t = setInterval(() => setK((x) => (x + 1) % WORDS.length), 2600)
    return () => clearInterval(t)
  }, [])
  return (
    <span className="co-turn" aria-hidden="true">
      <span className="co-turn__sizer">{WORDS.reduce((a, b) => (b.length > a.length ? b : a))}</span>
      {WORDS.map((w, i) => <span key={w} className={`co-turn__w${i === k ? ' is-on' : ''}${i === (k + WORDS.length - 1) % WORDS.length ? ' is-off' : ''}`}>{w}</span>)}
    </span>
  )
}

/* ---------- the schematic on the first screen ---------- */

// [id, icon, label, x, y] in a 640 x 440 box
const NODES = [
  ['sensor', 'iot', 'Sensors', 70, 92],
  ['board', 'chip', 'Hardware', 70, 330],
  ['fw', 'terminal', 'Firmware', 250, 212],
  ['cloud', 'cloud', 'Cloud', 432, 92],
  ['ai', 'ai', 'AI', 432, 330],
  ['app', 'mobile', 'Apps', 586, 212],
]
// the traces between them, in the order they are drawn
const TRACES = [
  ['t1', 'M106 92 H160 Q176 92 176 108 V196 Q176 212 192 212 H214'],
  ['t2', 'M106 330 H160 Q176 330 176 314 V228 Q176 212 192 212 H214'],
  ['t3', 'M286 212 H330 Q346 212 346 196 V108 Q346 92 362 92 H396'],
  ['t4', 'M286 212 H330 Q346 212 346 228 V314 Q346 330 362 330 H396'],
  ['t5', 'M432 128 V294'],
  ['t6', 'M468 92 H500 Q516 92 516 108 V196 Q516 212 532 212 H550'],
  ['t7', 'M468 330 H500 Q516 330 516 314 V228 Q516 212 532 212 H550'],
]
// pulses: [trace, start (s), length (s)]
const PULSES = [['t1', 0, 2.4], ['t2', 1.1, 2.4], ['t3', 0.6, 2.2], ['t4', 1.8, 2.2], ['t5', 2.4, 1.8], ['t6', 1.4, 2], ['t7', 2.8, 2]]

function Schematic() {
  const still = calm()
  return (
    <svg className="co-schem" viewBox="0 0 640 440" role="img" aria-label="From sensors and hardware, through firmware, to the cloud, AI and apps">
      <defs>
        <radialGradient id="co-pulse" r="0.5"><stop offset="0" stopColor="#7ff0bd" /><stop offset="1" stopColor="#7ff0bd" stopOpacity="0" /></radialGradient>
      </defs>
      {/* a faint board outline behind it all */}
      <rect className="s-frame" x="12" y="20" width="616" height="400" rx="18" />
      <path className="s-dots" d="M30 40h0M610 40h0M30 400h0M610 400h0" />
      {TRACES.map(([id, d], k) => (
        <g key={id}>
          <path className="s-trace-bed" d={d} />
          <path id={`co-${id}`} className="s-trace" d={d} pathLength="1" style={{ '--k': k }} />
        </g>
      ))}
      {!still && PULSES.map(([id, at, dur], k) => (
        <circle key={k} className="s-pulse" r="7" fill="url(#co-pulse)">
          <animateMotion dur={`${dur}s`} begin={`${2.2 + at}s`} repeatCount="indefinite" keyPoints="0;1" keyTimes="0;1" calcMode="linear">
            <mpath href={`#co-${id}`} />
          </animateMotion>
        </circle>
      ))}
      {NODES.map(([id, icon, label, x, y], k) => (
        <g key={id} className={`s-node s-node--${id}`} style={{ '--k': k }} transform={`translate(${x} ${y})`}>
          <g className="s-node__in">
            <rect className="s-node__glow" x="-44" y="-44" width="88" height="88" rx="22" />
            <rect className="s-node__box" x="-36" y="-36" width="72" height="72" rx="16" />
            <g className="s-node__ico" transform="translate(-14 -14)"><Icon name={icon} mono size={28} /></g>
            <text className="s-node__label" y="58" textAnchor="middle">{label}</text>
          </g>
        </g>
      ))}
    </svg>
  )
}

/* ---------- the services explorer ---------- */

function Explorer({ go }) {
  const [sel, setSel] = useState(0)
  const [hold, setHold] = useState(false)
  const ref = useRef(null)
  const seen = useSeen(ref)
  useEffect(() => {
    if (!seen || hold || calm()) return
    const t = setTimeout(() => setSel((x) => (x + 1) % AREAS.length), TURN_MS)
    return () => clearTimeout(t)
  }, [sel, hold, seen])
  const a = AREAS[sel]
  return (
    <div className={`co-exp co-in${seen ? ' is-live' : ''}${hold ? ' is-held' : ''}`} ref={ref} style={{ '--i': 2, '--ms': `${TURN_MS}ms` }} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      <div className="co-exp__tabs" role="tablist" aria-label="Engineering disciplines">
        {AREAS.map((x, i) => (
          <button key={x.key} type="button" role="tab" id={`co-tab-${x.key}`} aria-selected={i === sel} aria-controls="co-exp-panel" className={`co-exp__tab${i === sel ? ' is-on' : ''}`} onClick={() => setSel(i)}>
            <span className="co-exp__n">{String(i + 1).padStart(2, '0')}</span>
            <span className="co-exp__name">{x.name}</span>
            <span className="co-exp__bar" key={i === sel ? `on${sel}` : 'off'} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div className="co-exp__panel" id="co-exp-panel" role="tabpanel" aria-labelledby={`co-tab-${a.key}`} key={a.key}>
        <div className="co-exp__head">
          <span className="co-exp__ico"><Icon name={a.icon} mono size={30} /></span>
          <div>
            <h3>{a.name}</h3>
            <p>{a.line}</p>
          </div>
        </div>
        <ul className="co-exp__list">
          {a.list.map((s, j) => (
            <li key={s.slug} style={{ '--j': j }}>
              <Link to={`/services/${s.slug}`}>
                <span className="co-exp__sico"><Icon name={s.icon} mono size={18} /></span>
                <span><b>{s.title}</b><small>{s.short}</small></span>
                <span className="co-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
        <p className="co-exp__foot">
          {a.list.length} services in {a.name}.{' '}
          <a href="#contact" onClick={go('contact')}>Discuss your project <span aria-hidden="true">→</span></a>
        </p>
      </div>
    </div>
  )
}

/* ---------- the mission, lighting up word by word as it scrolls into view ---------- */

function Mission({ text }) {
  const ref = useRef(null)
  const [lit, setLit] = useState(calm() ? 1 : 0)
  useEffect(() => {
    if (calm()) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const vh = window.innerHeight
        setLit(Math.min(1, Math.max(0, (vh * 0.85 - r.top) / (vh * 0.5))))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  const words = text.split(' ')
  return (
    <blockquote className="co-mission" ref={ref}>
      {words.map((w, k) => <span key={k} className={k / words.length < lit ? 'is-lit' : ''}>{w} </span>)}
    </blockquote>
  )
}

/* ---------- how we work: a line that fills as the page scrolls ---------- */

function Steps() {
  const ref = useRef(null)
  const [p, setP] = useState(calm() ? 1 : 0)
  useEffect(() => {
    if (calm()) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        const r = ref.current?.getBoundingClientRect()
        if (!r) return
        const vh = window.innerHeight
        setP(Math.min(1, Math.max(0, (vh * 0.75 - r.top) / (r.height * 0.9 + vh * 0.15))))
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => { window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf) }
  }, [])
  const n = processSteps.length
  return (
    <ol className="co-steps" ref={ref} style={{ '--p': p }}>
      <span className="co-steps__line" aria-hidden="true"><i /></span>
      {processSteps.map((s, k) => (
        <li key={s.slug} className={p >= (k + 0.15) / n ? 'is-on' : ''}>
          <Link to={`/how-we-work/${s.slug}`} className="co-step">
            <span className="co-step__dot"><Icon name={s.icon} mono size={20} /></span>
            <span className="co-step__n">Step {k + 1}</span>
            <b>{s.step}</b>
            <span className="co-step__text">{s.tagline}</span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

/* ---------- the work: a row that slides ---------- */

function Cases({ go }) {
  const row = useRef(null)
  const [edge, setEdge] = useState([true, false])
  const look = useCallback(() => {
    const el = row.current
    if (!el) return
    setEdge([el.scrollLeft < 8, el.scrollLeft + el.clientWidth > el.scrollWidth - 8])
  }, [])
  useEffect(() => { look(); window.addEventListener('resize', look); return () => window.removeEventListener('resize', look) }, [look])
  const slide = (dir) => {
    const el = row.current
    const card = el?.querySelector('.co-case')
    if (!el || !card) return
    el.scrollBy({ left: dir * (card.offsetWidth + 24), behavior: calm() ? 'auto' : 'smooth' })
  }
  return (
    <>
      <div className="co-cases__nav co-in" style={{ '--i': 2 }}>
        <button type="button" onClick={() => slide(-1)} disabled={edge[0]} aria-label="Previous case study">←</button>
        <button type="button" onClick={() => slide(1)} disabled={edge[1]} aria-label="Next case study">→</button>
      </div>
      <div className="co-cases" ref={row} onScroll={look}>
        {caseStudies.map((c, k) => (
          <Link key={c.slug} to={`/work/${c.slug}`} className="co-case co-in" style={{ '--i': k + 2 }}>
            <span className="co-case__top">
              <span className="co-ico"><Icon name={c.icon} mono size={20} /></span>
              <span className="co-case__tag">{c.industry}</span>
            </span>
            <h3>{c.title}</h3>
            <p>{c.summary}</p>
            <dl className="co-case__stats">{c.results.map((r) => <div key={r.label}><dt>{r.value}</dt><dd>{r.label}</dd></div>)}</dl>
            <span className="co-more">View case study <span aria-hidden="true">→</span></span>
          </Link>
        ))}
        <div className="co-case co-case--cta co-in" style={{ '--i': caseStudies.length + 2 }}>
          <h3>Your product could be next.</h3>
          <p>Bring an idea, a specification or a prototype. We take it through design, build and launch.</p>
          <a className="co-btn co-btn--light" href="#contact" onClick={go('contact')}>Start a project <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </>
  )
}

// A light that follows the pointer over the tiles of a grid (sets --x and --y on the tile under it).
const glow = (e) => {
  const tile = e.target.closest?.('.co-glow')
  if (!tile) return
  const r = tile.getBoundingClientRect()
  tile.style.setProperty('--x', `${e.clientX - r.left}px`)
  tile.style.setProperty('--y', `${e.clientY - r.top}px`)
}

export default function HomePage() {
  // the top bar shows which part of the page is being read, and gains a line once the page has scrolled
  const [here, setHere] = useState('')
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    let obs = null
    if (typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setHere(e.target.id) }, { rootMargin: '-40% 0px -55% 0px' })
      ;['home', ...MENU.map(([id]) => id), 'contact'].forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    }
    return () => { window.removeEventListener('scroll', onScroll); obs?.disconnect() }
  }, [])

  // the light over the first screen follows the pointer
  const hero = useRef(null)
  useEffect(() => {
    const el = hero.current
    if (!el || calm() || !window.matchMedia('(pointer: fine)').matches) return
    let raf = 0, x = 0, y = 0
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      x = e.clientX - r.left; y = e.clientY - r.top
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--mx', `${x}px`); el.style.setProperty('--my', `${y}px`) })
    }
    el.addEventListener('pointermove', onMove, { passive: true })
    return () => { el.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf) }
  }, [])

  const go = (id) => (e) => {
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' })
    window.history.replaceState(null, '', `#${id}`)
  }
  const partner = partnerProducts[0]

  return (
    <div className="co">
      {/* ---------- the top bar (the site's logo sits over its left end) ---------- */}
      <nav className={`co-bar${scrolled ? ' is-scrolled' : ''}`} aria-label="Home page sections">
        <div className="co-bar__links">
          {MENU.map(([id, name]) => <a key={id} href={`#${id}`} className={here === id ? 'is-on' : ''} onClick={go(id)}>{name}</a>)}
        </div>
        <a className="co-btn co-btn--primary co-btn--sm" href="#contact" onClick={go('contact')}>Contact us</a>
      </nav>

      {/* ---------- first screen ---------- */}
      <header className="co-hero" id="home" ref={hero}>
        <div className="co-hero__grid-bg" aria-hidden="true" />
        <div className="co-hero__light" aria-hidden="true" />
        <div className="co-wrap co-hero__grid">
          <div className="co-hero__text">
            <p className="co-kicker co-kicker--light co-rise" style={{ '--i': 0 }}>Product engineering company · Coimbatore, India</p>
            <h1 className="co-h1">
              <span className="co-line"><span style={{ '--i': 1 }}>From circuit board</span></span>
              <span className="co-line"><span style={{ '--i': 2 }}>to <em>cloud.</em></span></span>
            </h1>
            <p className="co-hero__say co-rise" style={{ '--i': 3 }}>
              We design, build and launch <Turning /><span className="sr-only">connected devices, embedded firmware, cloud platforms, AI products, and web and mobile apps.</span>
            </p>
            <p className="co-hero__lead co-rise" style={{ '--i': 4 }}>
              One engineering team for electronics, firmware, software, cloud and AI, from the first idea to a product in your customers&apos; hands.
            </p>
            <div className="co-cta co-rise" style={{ '--i': 5 }}>
              <a className="co-btn co-btn--primary" href="#contact" onClick={go('contact')}>Start a project <span aria-hidden="true">→</span></a>
              <a className="co-btn co-btn--outline" href="#services" onClick={go('services')}>Explore our services</a>
            </div>
          </div>
          <div className="co-hero__art"><Schematic /></div>
        </div>
        <div className="co-wrap">
          <dl className="co-stats co-rise" style={{ '--i': 7 }}>
            {STATS.map((s) => <div key={s.label}><dt><Count to={s.n} /></dt><dd>{s.label}</dd></div>)}
          </dl>
        </div>
      </header>

      {/* ---------- services ---------- */}
      <Band id="services">
        <div className="co-wrap">
          <Head kicker="Services" title="End-to-end engineering under one roof." lead="Five disciplines that cover the whole life of a product, from hardware design to AI in production." />
          <Explorer go={go} />
        </div>
      </Band>

      {/* ---------- solutions ---------- */}
      <Band id="solutions" className="co-band--alt">
        <div className="co-wrap">
          <Head kicker="Solutions" title="Solutions shaped around your industry." lead="Ten proven starting points, adapted to how your sector works." />
          <ul className="co-sols" onPointerMove={glow}>
            {solutions.map((s, k) => (
              <li key={s.slug} className="co-in" style={{ '--i': 2 + k * 0.35 }}>
                <Link to={`/solutions/${s.slug}`} className="co-sol co-glow">
                  <span className="co-ico"><Icon name={s.icon} mono size={20} /></span>
                  <b>{s.title}</b>
                  <span className="co-sol__text">{s.tagline}</span>
                  <span className="co-sol__go" aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* ---------- work ---------- */}
      <Band id="work" className="co-band--work">
        <div className="co-wrap">
          <Head kicker="Our work" title="What we can build for you." lead="Reference projects across manufacturing, energy, healthcare, logistics and education." />
          <Cases go={go} />
        </div>
      </Band>

      {/* ---------- products ---------- */}
      <Band id="products" className="co-band--alt">
        <div className="co-wrap">
          <Head kicker="Products" title="Products we build and run ourselves." lead="Our own applications, and products we build with partners." />
          <div className="co-duo" onPointerMove={glow}>
            {partnerProducts.map((p, k) => (
              <Link key={p.name} to={p.page} className="co-prod co-glow co-in" style={{ '--i': k + 2 }}>
                <span className="co-prod__top">
                  <span className="co-ico co-ico--lg"><Icon name={p.icon} mono size={26} /></span>
                  <span className="co-chip"><i />{p.status}</span>
                </span>
                <span className="co-prod__name">{p.name}{p.full && <small>{p.full}</small>}</span>
                <span className="co-prod__text">{p.short}</span>
                <span className="co-more">Learn more about {p.name} <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
          <p className="co-note co-in" style={{ '--i': 4 }}>Built with <b>{partner.partner}</b>. Product enquiries: <b>{partner.contact.name}</b>, <a href={`tel:${partner.contact.tel}`}>{partner.contact.phone}</a></p>
          <h3 className="co-h3 co-in" style={{ '--i': 4 }}>Our applications</h3>
          <ul className="co-apps">
            {ourProducts.map((p, k) => (
              <li key={p.name} className="co-app co-in" style={{ '--i': 5 + k * 0.5 }}>
                <span className="co-ico"><Icon name={p.icon} mono size={20} /></span>
                <span><b>{p.name}</b>{p.text && <span>{p.text}</span>}</span>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      {/* ---------- about and how we work ---------- */}
      <Band id="about">
        <div className="co-wrap">
          <div className="co-about">
            <div>
              <p className="co-kicker co-in">About us</p>
              <Mission text={pillars[0].statement} />
            </div>
            <ul className="co-pillars">
              {pillars.map((p, k) => (
                <li key={p.slug} className="co-in" style={{ '--i': 2 + k }}>
                  <Link to={`/about/${p.slug}`}>
                    <span className="co-ico"><Icon name={p.icon} mono size={18} /></span>
                    <span><b>{p.label}</b><small>{p.statement}</small></span>
                    <span className="co-arrow" aria-hidden="true">→</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div className="co-how">
            <p className="co-kicker co-in">How we work</p>
            <h2 className="co-h2 co-in" style={{ '--i': 1 }}>Four steps from idea to launch.</h2>
            <Steps />
          </div>
        </div>
      </Band>

      {/* ---------- contact ---------- */}
      <Band id="contact" className="co-band--dark">
        <div className="co-contact__lines" aria-hidden="true"><i /><i /><i /></div>
        <div className="co-wrap co-contact">
          <div>
            <p className="co-kicker co-kicker--light co-in">Contact</p>
            <h2 className="co-h2 co-in" style={{ '--i': 1 }}>Have a product in mind? Let&apos;s talk.</h2>
            <p className="co-lead co-in" style={{ '--i': 2 }}>Tell us what you are building. Our office is in Coimbatore, Tamil Nadu, India.</p>
          </div>
          <ul className="co-ways">
            {CONTACT.map((c, k) => (
              <li key={c.label} className="co-in" style={{ '--i': 2 + k }}>
                <a href={c.href} {...(c.ext ? { target: '_blank', rel: 'noreferrer' } : {})}>
                  <span className="co-ico"><Icon name={c.icon} mono size={20} /></span>
                  <span><small>{c.label}</small><b>{c.value}</b></span>
                  <span className="co-arrow" aria-hidden="true">→</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Band>
    </div>
  )
}
