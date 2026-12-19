import { useEffect, useRef, useState } from 'react'
import { socoProduct as soco } from '../data/ourProducts.js'
import { facts, band, videos, idea, journey, subjects, tongues, parts, features, numbers, glance, faq } from '../data/soco.js'
import { Films, Sect, PhoneMark } from './FufuPage.jsx'
import '../fufu.css'
import '../soco.css'

// The page of SoCo (/soco), Solid Coding: a coding and robotics kit made with
// the same partner as fufu. It shares the fufu page's frame (fufu.css, under
// .fu) with a look of its own (.so, soco.css): the blocks, the controller and
// the blinking light of the partner's film, drawn in HTML so that they run.
//
//   Kit    a program of blocks beside the controller and its light. The light
//          blinks as the program says: the WAIT numbers set its pace.

const calm = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
const TONES = ['coral', 'sky', 'sun', 'mint', 'grape']

/* ---------- the blocks ---------- */

function Block({ word, pin, value, unit, sign = '=', inner, hot, open, close }) {
  return (
    <div className={`so-block${inner ? ' is-inner' : ''}${hot ? ' is-hot' : ''}`}>
      <b>{word}</b>
      {open && <b>{'{'}</b>}
      {close && <b>{'}'}</b>}
      {pin && <i className="is-pin">{pin}</i>}
      {/* as in the film: SET P3 = 1, but WAIT 1 ◆ s */}
      {value != null && !unit && <i className="is-sign"><span>{sign}</span></i>}
      {value != null && <i className="is-val">{value}</i>}
      {unit && <i className="is-sign"><span /></i>}
      {unit && <i className="is-unit">{unit}</i>}
    </div>
  )
}

// The program of the first project, the controller and the light. `wait`: the seconds of each WAIT.
function Kit({ wait = 2, hot = false }) {
  return (
    <div className="so-kit" style={{ '--period': `${wait * 2}s` }}>
      <div className="so-prog" aria-label={`The program: while 1 equals 1, set P3 to 1, wait ${wait} seconds, set P3 to 0, wait ${wait} seconds.`}>
        <Block word="START" />
        <Block word="WHILE" pin="1" value="1" />
        <Block word="" open />
        <Block word="SET" pin="P3" value="1" inner />
        <Block word="WAIT" value={wait} sign="" unit="s" inner hot={hot} />
        <Block word="SET" pin="P3" value="0" inner />
        <Block word="WAIT" value={wait} sign="" unit="s" inner hot={hot} />
        <Block word="" close />
      </div>
      <div className="so-hw" aria-hidden="true">
        <div className="so-ctrl">
          <span className="so-ctrl__screen"><i className="is-on">P3 = 1</i><i className="is-off">P3 = 0</i></span>
          <span className="so-ctrl__button" />
          <span className="so-ctrl__name">Controller</span>
        </div>
        <span className="so-wire" />
        <div className="so-board"><span className="so-led" /></div>
      </div>
    </div>
  )
}

/* ---------- small drawings ---------- */

const PART_ART = {
  blocks: <div className="so-mini-prog"><Block word="SET" pin="P3" value="1" /><Block word="WAIT" value="1" sign="" unit="s" /></div>,
  controller: <div className="so-ctrl so-ctrl--small"><span className="so-ctrl__screen"><i className="is-on">P3 = 1</i><i className="is-off">P3 = 0</i></span><span className="so-ctrl__button" /></div>,
  build: <div className="so-board so-board--small"><span className="so-led" /></div>,
  book: (
    <svg className="so-book" viewBox="0 0 120 80" aria-hidden="true">
      <path className="b-page" d="M60 14C46 6 26 6 10 10v58c16-4 36-4 50 4Z" /><path className="b-page" d="M60 14c14-8 34-8 50-4v58c-16-4-36-4-50 4Z" />
      <path className="b-line" d="M20 24h28M20 33h28M20 42h20M72 24h28M72 33h22" /><rect className="b-block" x="72" y="42" width="26" height="9" rx="2.500" /><rect className="b-block" x="72" y="54" width="20" height="9" rx="2.500" />
    </svg>
  ),
}

const SUBJECT_ART = {
  code: <span className="so-sym">{'{ }'}</span>,
  maths: <span className="so-sym">1 2 4</span>,
  robot: <span className="so-sym so-sym--led"><span className="so-led" /></span>,
  think: <span className="so-sym">IF ?</span>,
}

const MENU = [['soco-watch', 'Film'], ['soco-idea', 'The idea'], ['soco-try', 'Try it'], ['soco-language', 'Any language'], ['soco-learn', 'Learning'], ['soco-kit', 'The kit'], ['soco-class', 'Classroom'], ['soco-facts', 'Facts'], ['soco-faq', 'Questions']]

export default function SocoPage() {
  const [wait, setWait] = useState(1)
  const [tongue, setTongue] = useState(1)

  // parts out of sight stand still (data-off: fufu.css stops their animations)
  const page = useRef(null)
  useEffect(() => {
    const root = page.current
    if (!root || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((entries) => { for (const e of entries) e.target.toggleAttribute('data-off', !e.isIntersecting) }, { rootMargin: '120px 0px' })
    root.querySelectorAll('.fu-hero, .fu-band, .fu-sect').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])

  // the menu shows which part is being read
  const [here, setHere] = useState('')
  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((entries) => { for (const e of entries) if (e.isIntersecting) setHere(e.target.id) }, { rootMargin: '-45% 0px -50% 0px' })
    MENU.forEach(([id]) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => obs.disconnect()
  }, [])

  const go = (id) => (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', block: 'start' }) }
  const t = tongues[tongue]

  return (
    <div className="fu so" ref={page}>
      <a className="fu-pill" href="#soco-enquire" onClick={go('soco-enquire')}><i />Enquire</a>

      {/* ---------- first screen ---------- */}
      <header className="fu-hero">
        <div className="fu-hero__sky" aria-hidden="true">
          <span className="fu-blob fu-blob--sun" /><span className="fu-blob fu-blob--mint" /><span className="fu-blob fu-blob--pink" />
        </div>
        <div className="fu-wrap fu-hero__grid">
          <div className="fu-hero__text">
            <p className="fu-badge"><i />{soco.status}</p>
            <p className="so-logo" aria-label="SoCo, Solid Coding">
              <span className="so-logo__mark" aria-hidden="true">{'{ }'}</span>
              <span aria-hidden="true"><b>So</b><b>Co</b><small>Solid Coding</small></span>
            </p>
            <h1 className="fu-h1">Code you can <span className="fu-mark">hold in your hand.</span></h1>
            <p className="fu-lead">
              SoCo is a coding and robotics kit. Every line of code is a block. Children connect the blocks, turn the controller on,
              and watch a machine do exactly what they told it to.
            </p>
            <div className="fu-cta">
              <a className="fu-btn fu-btn--main" href="#soco-enquire" onClick={go('soco-enquire')}>Enquire now</a>
              <a className="fu-btn fu-btn--ghost" href="#soco-watch" onClick={go('soco-watch')}><span className="fu-btn__play" aria-hidden="true" />Watch the 5-minute film</a>
            </div>
            <ul className="fu-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
            <p className="fu-with">In collaboration with <b>{soco.partner}</b></p>
          </div>
          <div className="fu-hero__set"><Kit wait={1} /></div>
        </div>
      </header>

      <div className="fu-band" aria-hidden="true">
        <div className="fu-band__run">
          {[0, 1, 2, 3].map((n) => band.map((w, k) => <span key={`${n}${w}`}><i className={`is-${TONES[k % TONES.length]}`} />{w}</span>))}
        </div>
      </div>

      <nav className="fu-nav" aria-label="On this page">
        {MENU.map(([id, name]) => <a key={id} href={`#${id}`} className={here === id ? 'is-on' : ''} onClick={go(id)}>{name}</a>)}
      </nav>

      {/* ---------- the film ---------- */}
      <Sect id="soco-watch" className="fu-watch">
        <div className="fu-wrap">
          <p className="fu-eyebrow">See the idea</p>
          <h2 className="fu-h2">Watch SoCo <span className="fu-mark">come to life.</span></h2>
          <Films list={videos} />
          <p className="fu-note">A concept film from the team behind SoCo.</p>
        </div>
      </Sect>

      {/* ---------- the idea ---------- */}
      <Sect id="soco-idea" className="so-idea">
        <div className="fu-wrap">
          <p className="fu-eyebrow">The idea</p>
          <h2 className="fu-h2">One line of code. <span className="fu-mark">One block.</span></h2>
          <ol className="so-idea__list">
            {idea.map((x, k) => (
              <li key={x.name} className="fu-in" style={{ '--i': k }}>
                <span className="so-idea__n">{k + 1}</span>
                <h3>{x.name}</h3>
                <p>{x.text}</p>
              </li>
            ))}
          </ol>
          <div className="so-save fu-in" aria-hidden="true">
            <span className="so-save__line"><i>SET P3 = 1</i><em>save</em></span>
            <span className="so-save__arrow" />
            <span className="so-save__chip">memory</span>
            <span className="so-save__arrow" />
            <Block word="SET" pin="P3" value="1" />
          </div>
        </div>
      </Sect>

      {/* ---------- try it ---------- */}
      <Sect id="soco-try" className="fu-try so-try">
        <div className="fu-wrap fu-try__grid">
          <div className="fu-try__text">
            <p className="fu-eyebrow">Try it</p>
            <h2 className="fu-h2">Change a number. <span className="fu-mark">See it happen.</span></h2>
            <p className="fu-lead">This is the first SoCo project: a light that blinks. Choose how long each WAIT block waits.</p>
            <div className="so-waits" role="group" aria-label="Seconds to wait">
              {[1, 2, 4].map((s) => (
                <button key={s} type="button" className={s === wait ? 'is-on' : ''} aria-pressed={s === wait} onClick={() => setWait(s)}>
                  WAIT <b>{s}</b> s
                </button>
              ))}
            </div>
            <p className="so-readout" aria-live="polite">
              {wait === 1 ? 'Fast! ' : wait === 4 ? 'Slow. ' : ''}The light stays on for {wait} {wait === 1 ? 'second' : 'seconds'}, off for {wait}, and again, for as long as the program runs.
            </p>
            {/* on narrow screens the kit comes here, next to its buttons */}
            <div className="so-try__here"><Kit wait={wait} hot /></div>
            <ol className="fu-steps">
              {journey.map((s, k) => (
                <li key={s.name} className="fu-step" style={{ '--i': k }}>
                  <span className="fu-steps__n">{k + 1}</span>
                  <div><h3>{s.name}</h3><p>{s.text}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <div className="fu-try__set"><Kit wait={wait} hot /></div>
        </div>
      </Sect>

      {/* ---------- any language ---------- */}
      <Sect id="soco-language" className="so-lang">
        <div className="fu-wrap">
          <p className="fu-eyebrow">Any language</p>
          <h2 className="fu-h2">Different words. <span className="fu-mark">The same logic.</span></h2>
          <p className="fu-lead">A child who thinks in Kannada should not have to learn English before learning to code. In SoCo, the words on the blocks follow the children’s language.</p>
          <div className="so-tongues fu-in" role="group" aria-label="Language of the blocks">
            {tongues.map((x, k) => (
              <button key={x.id} type="button" className={k === tongue ? 'is-on' : ''} aria-pressed={k === tongue} onClick={() => setTongue(k)} lang={x.id}>{x.name}</button>
            ))}
          </div>
          <div className="so-same fu-in">
            {tongues.map((x, k) => (
              <div key={x.id} className={`so-same__row${k === tongue ? ' is-on' : ''}`}>
                <span className="so-same__lang">{x.label || x.name}</span>
                <div className="so-block so-block--if" lang={x.id}><b>{x.word}</b><i className="is-pin">P1</i><i className="is-sign"><span>=</span></i><i className="is-val">1</i></div>
              </div>
            ))}
            <span className="so-same__tag">same logic</span>
          </div>
          <p className="so-big fu-in" aria-live="polite"><span lang={t.id}>{t.word}</span> means <b>IF</b>. The program does the same thing in every language.</p>
        </div>
      </Sect>

      {/* ---------- what children learn ---------- */}
      <Sect id="soco-learn" className="fu-learn">
        <div className="fu-wrap">
          <p className="fu-eyebrow">What children learn</p>
          <h2 className="fu-h2">Coding is more than <span className="fu-mark">typing.</span></h2>
          <div className="so-subjects">
            {subjects.map((s, k) => (
              <article key={s.id} className={`fu-subject so-subject is-${TONES[k]}`} style={{ '--i': k }}>
                <span className="so-subject__art" aria-hidden="true">{SUBJECT_ART[s.id]}</span>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- the kit ---------- */}
      <Sect id="soco-kit" className="fu-parts">
        <div className="fu-wrap">
          <p className="fu-eyebrow">What is in the kit</p>
          <h2 className="fu-h2">Four parts, <span className="fu-mark">one program.</span></h2>
          <div className="fu-partgrid">
            {parts.map((p, k) => (
              <article key={p.id} className={`fu-part so-part--${p.id}`} style={{ '--i': k }}>
                <div className="fu-part__art" aria-hidden="true">{PART_ART[p.id]}</div>
                <h3>{p.name}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- the classroom ---------- */}
      <Sect id="soco-class" className="fu-class">
        <div className="fu-wrap">
          <p className="fu-eyebrow">For schools and teachers</p>
          <h2 className="fu-h2">Made for a <span className="fu-mark">real classroom.</span></h2>
          <div className="fu-features">
            {features.map((f, k) => (
              <article key={f.id} className={`fu-feature so-feature is-${TONES[k % TONES.length]}`} style={{ '--i': k }}>
                <span className="so-feature__n" aria-hidden="true">{String(k + 1).padStart(2, '0')}</span>
                <h3>{f.name}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </Sect>

      {/* ---------- the facts ---------- */}
      <Sect id="soco-facts" className="fu-spec">
        <div className="fu-wrap">
          <p className="fu-eyebrow">SoCo at a glance</p>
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
        </div>
      </Sect>

      {/* ---------- questions ---------- */}
      <Sect id="soco-faq" className="fu-faq">
        <div className="fu-wrap">
          <p className="fu-eyebrow">Questions and answers</p>
          <h2 className="fu-h2">Good to <span className="fu-mark">know.</span></h2>
          <div className="fu-qs">
            {[faq.slice(0, Math.ceil(faq.length / 2)), faq.slice(Math.ceil(faq.length / 2))].map((half, h) => (
              <div key={h}>
                {half.map((f, k) => (
                  <details key={f.q} className="fu-q fu-in" name="soco-faq" style={{ '--i': k }} open={h === 0 && k === 0}>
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
      <Sect id="soco-enquire" className="fu-ask">
        <div className="fu-wrap">
          <div className="fu-askcard">
            <div className="so-askblocks" aria-hidden="true">
              <Block word="IF" pin="SCHOOL" value="READY" />
              <Block word="CALL" pin="US" />
            </div>
            <p className="fu-badge fu-badge--light"><i />{soco.status}</p>
            <h2 className="fu-h2">Want SoCo in your school?</h2>
            <p className="fu-lead">SoCo is on its way to market. Talk to us about your school, learning centre or programme.</p>
            <div className="fu-askcard__who">
              <span>For enquiries</span>
              <b>{soco.contact.name}</b>
              <a className="fu-btn fu-btn--call" href={`tel:${soco.contact.tel}`}><PhoneMark />{soco.contact.phone}</a>
            </div>
            <p className="fu-with">SoCo is made in collaboration with <b>{soco.partner}</b></p>
          </div>
        </div>
      </Sect>
    </div>
  )
}
