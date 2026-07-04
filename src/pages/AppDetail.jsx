import { useParams, Link } from 'react-router-dom'
import { mobileApps, getApp } from '../data/products.js'
import Aurora from '../components/Aurora.jsx'
import Reveal from '../components/Reveal.jsx'

// Crisp, filled store logos (official badges use solid marks).
const AppleLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
    <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zM15.53 3.83c.843-1.012 1.4-2.427 1.245-3.83-1.207.052-2.662.805-3.532 1.818-.78.896-1.454 2.338-1.273 3.714 1.338.104 2.715-.688 3.559-1.701" />
  </svg>
)
const PlayLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
    <defs>
      <linearGradient id="gp-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#00e0ff" />
        <stop offset="0.4" stopColor="#00e676" />
        <stop offset="0.72" stopColor="#ffd600" />
        <stop offset="1" stopColor="#ff3d00" />
      </linearGradient>
    </defs>
    <path fill="url(#gp-grad)" d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 0 1 0 2.594zM1.337.924a1.486 1.486 0 0 0-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 0 0-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
  </svg>
)

function Stars({ value }) {
  const full = Math.round(value)
  return (
    <span className="stars" aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={`stars__s ${n <= full ? 'is-on' : ''}`} aria-hidden="true">★</span>
      ))}
    </span>
  )
}

function StoreButtons({ app }) {
  return (
    <div className="app-card__stores">
      {app.appStore ? (
        <a className="store-btn" href={app.appStore} target="_blank" rel="noopener noreferrer">
          <AppleLogo /><span><small>Download on the</small>App Store</span>
        </a>
      ) : (
        <span className="store-btn store-btn--soon"><AppleLogo /><span><small>Coming to</small>App Store</span></span>
      )}
      {app.playStore ? (
        <a className="store-btn" href={app.playStore} target="_blank" rel="noopener noreferrer">
          <PlayLogo /><span><small>Get it on</small>Google Play</span>
        </a>
      ) : (
        <span className="store-btn store-btn--soon"><PlayLogo /><span><small>Coming to</small>Google Play</span></span>
      )}
    </div>
  )
}

export default function AppDetail() {
  const { slug } = useParams()
  const app = getApp(slug)

  if (!app) {
    return (
      <section className="section container" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <h1 className="gradient-text" style={{ marginBottom: 16 }}>App not found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          This app doesn’t exist or may have moved.
        </p>
        <Link to="/products" className="btn btn--primary">Back to Products</Link>
      </section>
    )
  }

  const shots = app.screenshots?.length ? app.screenshots : [1, 2, 3, 4]
  const others = mobileApps.filter((a) => a.slug !== app.slug)

  return (
    <article className="appd">
      {/* Hero */}
      <header className="appd-hero">
        <Aurora variant="brand" />
        <div className="container">
          <nav className="pillar-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link><span aria-hidden="true">/</span>
            <Link to="/products">Products</Link><span aria-hidden="true">/</span>
            <span className="pillar-breadcrumb__current">{app.name}</span>
          </nav>

          <div className="appd-hero__inner">
            <span className="appd-hero__icon" style={{ background: app.accent }}>
              {app.logo ? <img src={app.logo} alt={app.name} /> : app.mono}
            </span>
            <div className="appd-hero__meta">
              <h1 className="appd-hero__name">{app.name}</h1>
              <p className="appd-hero__cat">{app.category}</p>
              <div className="appd-hero__stats">
                {app.rating ? (
                  <span className="appd-stat"><Stars value={app.rating} /> <strong>{app.rating}</strong> <small>{app.reviews} reviews</small></span>
                ) : (
                  <span className="appd-stat"><span className="app-card__new">New</span></span>
                )}
                <span className="appd-stat appd-stat--price">{app.price}</span>
              </div>
              <StoreButtons app={app} />
            </div>
          </div>
        </div>
      </header>

      {/* Screenshots */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="pillar-sectionhead"><span className="title-eyebrow">Preview</span><h2 className="pillar-h2">Screenshots</h2></div>
          </Reveal>
          <div className="appd-shots">
            {shots.map((s, i) => (
              <Reveal key={i} delay={(i % 4) * 70}>
                <div className="appd-shot">
                  {typeof s === 'string' ? (
                    <img src={s} alt={`${app.name} screenshot ${i + 1}`} />
                  ) : (
                    <div className="appd-shot__placeholder" style={{ background: app.accent }}>
                      <span>{app.mono}</span>
                      <small>Screenshot {i + 1}</small>
                    </div>
                  )}
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About + highlights */}
      <section className="section section--alt">
        <div className="container container--narrow">
          <Reveal>
            <div className="pillar-sectionhead"><span className="title-eyebrow">About this app</span></div>
            <p className="pillar-overview">{app.description}</p>
          </Reveal>
          {app.highlights?.length > 0 && (
            <Reveal>
              <ul className="checklist" style={{ marginTop: 24 }}>
                {app.highlights.map((h) => <li key={h}>{h}</li>)}
              </ul>
            </Reveal>
          )}
          <Reveal>
            <div style={{ marginTop: 28 }}><StoreButtons app={app} /></div>
          </Reveal>
        </div>
      </section>

      {/* Other apps */}
      {others.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal>
              <div className="pillar-sectionhead"><span className="title-eyebrow">More from Trinovtech</span><h2 className="pillar-h2">Other apps</h2></div>
            </Reveal>
            <div className="app-grid">
              {others.map((o) => (
                <Link key={o.slug} to={`/products/${o.slug}`} className="card app-card app-card--link">
                  <div className="app-card__top">
                    <span className="app-card__icon" style={{ background: o.accent }}>
                      {o.logo ? <img src={o.logo} alt={o.name} /> : o.mono}
                    </span>
                    <div className="app-card__meta">
                      <h3 className="app-card__name">{o.name}</h3>
                      <span className="app-card__cat">{o.category}</span>
                      <div className="app-card__rating">
                        {o.rating ? (<><Stars value={o.rating} /><span className="app-card__rateno">{o.rating}</span></>) : (<span className="app-card__new">New</span>)}
                      </div>
                    </div>
                  </div>
                  <span className="app-card__view">View app →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
