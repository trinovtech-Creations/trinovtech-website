import { useEffect, useRef, useState } from 'react'
import { socoProduct as soco } from '../data/ourProducts.js'
import { facts, band, videos, idea, journey, subjects, parts, features, numbers, glance, faq, photoSets, blockWords } from '../data/soco.js'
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

// A block, drawn after the real ones: an icon, the word on a label and, for a
// line with values, a row of tiles ending in an empty slot.
//   tiles  [text, kind]: kind 'val' | 'pin' | 'sign' (teal diamond) | 'blank' (white diamond) | 'unit'
const ICON = { START: '▶', WHILE: '⟳', SET: '↑', WAIT: '◷', END: '■', '{': '{', '}': '}', IF: '?', CALL: '☎' }
const set = (pin, v) => [[pin, 'pin'], ['=', 'sign'], [v, 'val']]
const wait = (n) => [[n, 'val'], ['', 'blank'], ['s', 'unit']]

function Block({ word, tiles, inner, wide, hot }) {
  return (
    <div className={`so-block${tiles ? ' has-tiles' : ''}${inner ? ' is-inner' : ''}${wide ? ' is-wide' : ''}${hot ? ' is-hot' : ''}`}>
      <span className={`so-block__icon is-${ICON[word] ? word.replace(/[{}]/g, 'brace') : 'x'}`}>{ICON[word] ?? ''}</span>
      <b className="so-block__word">{word}</b>
      {tiles && (
        <span className="so-block__tiles">
          {tiles.map(([t, k], n) => <i key={n} className={`is-${k}`}><span>{t}</span></i>)}
          <i className="is-slot" />
        </span>
      )}
    </div>
  )
}

// The controller, upright as in the photos: screen, four keys, a round pad, the light strip and the red button.
function Controller({ small }) {
  return (
    <div className={`so-ctrl${small ? ' so-ctrl--small' : ''}`}>
      <span className="so-ctrl__screen"><i className="is-on">P3 = 1</i><i className="is-off">P3 = 0</i></span>
      <span className="so-ctrl__keys"><i /><i /><i /><i /></span>
      <span className="so-ctrl__pad"><i /></span>
      <span className="so-ctrl__strip"><i /><i /><i /><b /></span>
      <span className="so-ctrl__red" />
    </div>
  )
}

// The breadboard with its light (the yellow LED of the first project).
const Board = ({ small }) => <div className={`so-board${small ? ' so-board--small' : ''}`}><span className="so-board__wire" /><span className="so-led" /></div>

// The program of the first project, the controller and the light, as in the photos. `wait`: the seconds of each WAIT.
function Kit({ wait: w = 2, hot = false }) {
  return (
    <div className="so-kit" style={{ '--period': `${w * 2}s` }}>
      <div className="so-prog" aria-label={`The program: while 1 equals 1, set P3 to 0, wait ${w} seconds, set P3 to 1, wait ${w} seconds. End.`}>
        <Block word="START" />
        <Block word="WHILE" tiles={[['1', 'val'], ['=', 'sign'], ['1', 'val']]} />
        <Block word="{" wide />
        <Block word="SET" tiles={set('P3', '0')} inner />
        <Block word="WAIT" tiles={wait(w)} inner hot={hot} />
        <Block word="SET" tiles={set('P3', '1')} inner />
        <Block word="WAIT" tiles={wait(w)} inner hot={hot} />
        <Block word="}" wide />
        <Block word="END" />
      </div>
      <div className="so-hw" aria-hidden="true">
        <span className="so-cable" />
        <Controller />
        <Board />
      </div>
    </div>
  )
}

/* ---------- small drawings ---------- */

const PART_ART = {
  blocks: <div className="so-mini-prog"><Block word="SET" tiles={set('P3', '1')} /><Block word="WAIT" tiles={wait('1')} /></div>,
  controller: <Controller small />,
  build: <Board small />,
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

const MENU = [['soco-watch', 'Film'], ['soco-photos', 'Photos'], ['soco-idea', 'The idea'], ['soco-try', 'Try it'], ['soco-learn', 'Learning'], ['soco-kit', 'The kit'], ['soco-class', 'Classroom'], ['soco-facts', 'Facts'], ['soco-faq', 'Questions']]

export default function SocoPage() {
  const [wait, setWait] = useState(1)
  const [lang, setLang] = useState('english')
  const shown = photoSets.find((x) => x.id === lang)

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
            <p className="fu-with">A product from <b>{soco.partner}</b></p>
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
          <p className="fu-note">A concept film from Outside Frog Pvt Ltd, the makers of SoCo.</p>
        </div>
      </Sect>

      {/* ---------- photos of the real kit ---------- */}
      <Sect id="soco-photos" className="so-photos">
        <div className="fu-wrap">
          <p className="fu-eyebrow">The real kit</p>
          <h2 className="fu-h2">Built, connected <span className="fu-mark">and running.</span></h2>
          <p className="fu-lead">The first project on the real SoCo kit: the blocks, the controller and a light on a breadboard. The blocks come with their words in English, Hindi or Sanskrit.</p>
          <div className="so-langs" role="tablist" aria-label="Words on the blocks">
            {photoSets.map((x) => (
              <button key={x.id} type="button" role="tab" aria-selected={x.id === lang} className={x.id === lang ? 'is-on' : ''} onClick={() => setLang(x.id)}>
                {x.name}{x.native !== x.name && <span lang={x.id === 'hindi' ? 'hi' : 'sa'}>{x.native}</span>}
              </button>
            ))}
          </div>
          <div className={`so-gallery is-${shown.photos.length}`} role="tabpanel" aria-label={`Photos with ${shown.name} blocks`}>
            {shown.photos.map((ph) => (
              <a key={ph.src} href={ph.src} target="_blank" rel="noreferrer" className={ph.h > ph.w ? 'is-tall' : ''}>
                <img src={ph.src} width={ph.w} height={ph.h} alt={ph.alt} loading="lazy" decoding="async" />
              </a>
            ))}
          </div>
          <table className="so-words">
            <caption>The same program, the words on its blocks</caption>
            <thead><tr><th scope="col">English</th><th scope="col">Hindi</th><th scope="col">Sanskrit</th></tr></thead>
            <tbody>
              {blockWords.map((x) => (
                <tr key={x.en} className={lang === 'english' ? 'on-en' : lang === 'hindi' ? 'on-hi' : 'on-sa'}>
                  <td>{x.en}</td><td lang="hi">{x.hi}</td><td lang="sa">{x.sa}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
            <Block word="SET" tiles={set('P3', '1')} />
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
              <Block word="IF" tiles={[['SCHOOL', 'pin'], ['=', 'sign'], ['READY', 'val']]} />
              <Block word="CALL" tiles={[['US', 'pin']]} inner />
            </div>
            <p className="fu-badge fu-badge--light"><i />{soco.status}</p>
            <h2 className="fu-h2">Want SoCo in your school?</h2>
            <p className="fu-lead">SoCo is on its way to market. Talk to us about your school, learning centre or programme.</p>
            <div className="fu-askcard__who">
              <span>For enquiries</span>
              <b>{soco.contact.name}</b>
              <a className="fu-btn fu-btn--call" href={`tel:${soco.contact.tel}`}><PhoneMark />{soco.contact.phone}</a>
            </div>
            <p className="fu-with">SoCo is a product from <b>{soco.partner}</b></p>
          </div>
        </div>
      </Sect>
    </div>
  )
}
