import { useParams, Link } from 'react-router-dom'
import { webApps, getWebApp } from '../data/products.js'
import Icon from '../components/Icon.jsx'
import Aurora from '../components/Aurora.jsx'
import Reveal from '../components/Reveal.jsx'

export default function WebAppDetail() {
  const { slug } = useParams()
  const app = getWebApp(slug)

  if (!app) {
    return (
      <section className="section container" style={{ textAlign: 'center', minHeight: '60vh' }}>
        <h1 className="gradient-text" style={{ marginBottom: 16 }}>Web app not found</h1>
        <p style={{ color: 'var(--text-muted)', marginBottom: 24 }}>
          This product doesn’t exist or may have moved.
        </p>
        <Link to="/products" className="btn btn--primary">Back to Products</Link>
      </section>
    )
  }

  const shots = app.screenshots?.length ? app.screenshots : [1, 2]
  const others = webApps.filter((w) => w.slug !== app.slug)

  const VisitBtn = ({ className = 'btn btn--primary btn--lg' }) =>
    app.url
      ? <a href={app.url} target="_blank" rel="noopener noreferrer" className={className}>Visit site →</a>
      : <span className={`${className} btn--disabled`}>Coming soon</span>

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
              <Icon name={app.icon} mono size={44} />
            </span>
            <div className="appd-hero__meta">
              <h1 className="appd-hero__name">{app.name}</h1>
              <p className="appd-hero__cat">{app.tagline}</p>
              {app.tags?.length > 0 && (
                <div className="product-card__tags" style={{ margin: '0 0 18px' }}>
                  {app.tags.map((t) => <span key={t} className="product-tag">{t}</span>)}
                </div>
              )}
              <VisitBtn />
            </div>
          </div>
        </div>
      </header>

      {/* Screenshots (browser frames) */}
      <section className="section">
        <div className="container">
          <Reveal>
            <div className="pillar-sectionhead"><span className="title-eyebrow">Preview</span><h2 className="pillar-h2">Screenshots</h2></div>
          </Reveal>
          <div className="webshots">
            {shots.map((s, i) => (
              <Reveal key={i} delay={(i % 2) * 90}>
                <div className="webshot">
                  <div className="webshot__bar"><span /><span /><span /></div>
                  {typeof s === 'string' ? (
                    <img src={s} alt={`${app.name} screenshot ${i + 1}`} />
                  ) : (
                    <div className="webshot__placeholder" style={{ background: app.accent }}>
                      <Icon name={app.icon} mono size={40} />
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
            <div className="pillar-sectionhead"><span className="title-eyebrow">About</span></div>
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
            <div style={{ marginTop: 28 }}><VisitBtn /></div>
          </Reveal>
        </div>
      </section>

      {/* Other web apps */}
      {others.length > 0 && (
        <section className="section">
          <div className="container">
            <Reveal>
              <div className="pillar-sectionhead"><span className="title-eyebrow">More products</span><h2 className="pillar-h2">Other web apps</h2></div>
            </Reveal>
            <div className="grid grid--3">
              {others.map((o) => (
                <Link key={o.slug} to={`/products/web/${o.slug}`} className="card product-card">
                  <div className="product-card__icon"><Icon name={o.icon} /></div>
                  <h3>{o.name}</h3>
                  <p className="product-card__tagline">{o.tagline}</p>
                  <span className="card__link" style={{ marginTop: 14 }}>View →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </article>
  )
}
