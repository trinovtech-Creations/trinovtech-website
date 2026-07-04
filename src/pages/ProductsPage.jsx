import { Link } from 'react-router-dom'
import { mobileApps, webApps, inventions } from '../data/products.js'
import SectionHeader from '../components/SectionHeader.jsx'
import Reveal from '../components/Reveal.jsx'
import Tilt from '../components/Tilt.jsx'
import Icon from '../components/Icon.jsx'
import Aurora from '../components/Aurora.jsx'
import CTASection from '../sections/CTASection.jsx'
import ContactSection from '../sections/ContactSection.jsx'

// Render a 5-star rating row.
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

export default function ProductsPage() {
  return (
    <>
      {/* Hero */}
      <header className="products-hero">
        <Aurora variant="brand" />
        <div className="container">
          <Reveal>
            <span className="title-eyebrow">Our Products</span>
            <h1 className="products-hero__title gradient-text">Products we’ve built</h1>
            <p className="products-hero__sub">
              Mobile apps, web platforms and hardware inventions engineered by Trinovtech.
            </p>
          </Reveal>
        </div>
      </header>

      {/* Mobile apps — app-store style */}
      <section className="section section-anchor" id="mobile-apps">
        <div className="container">
          <Reveal>
            <SectionHeader
              title={<><span className="title-eyebrow">On the stores</span><span className="gradient-text">Mobile Apps</span></>}
              subtitle="Download our apps on the App Store and Google Play."
            />
          </Reveal>
          <div className="app-grid">
            {mobileApps.map((app, i) => (
              <Reveal key={app.slug} delay={(i % 3) * 90}>
                <Tilt>
                  <Link to={`/products/${app.slug}`} className="card app-card app-card--link">
                    <div className="app-card__top">
                      <span className="app-card__icon" style={{ background: app.accent }}>
                        {app.logo ? <img src={app.logo} alt={app.name} /> : app.mono}
                      </span>
                      <div className="app-card__meta">
                        <h3 className="app-card__name">{app.name}</h3>
                        <span className="app-card__cat">{app.category}</span>
                        <div className="app-card__rating">
                          {app.rating ? (
                            <>
                              <Stars value={app.rating} />
                              <span className="app-card__rateno">{app.rating}</span>
                              <span className="app-card__reviews">· {app.reviews} reviews</span>
                            </>
                          ) : (
                            <span className="app-card__new">New</span>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="app-card__tagline">{app.tagline}</p>
                    <div className="app-card__foot">
                      <span className="app-card__price">{app.price}</span>
                      <span className="app-card__view">View app →</span>
                    </div>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Web apps */}
      <section className="section section--alt section-anchor" id="web-apps">
        <div className="container">
          <Reveal>
            <SectionHeader
              title={<><span className="title-eyebrow">Web Platforms</span><span className="gradient-text">Web Apps</span></>}
              subtitle="Web products and platforms we’ve designed and built."
            />
          </Reveal>
          <div className="grid grid--3">
            {webApps.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 3) * 90}>
                <Tilt>
                  <Link to={`/products/web/${p.slug}`} className="card product-card product-card--link">
                    <div className="product-card__icon"><Icon name={p.icon} /></div>
                    <h3>{p.name}</h3>
                    <p className="product-card__tagline">{p.tagline}</p>
                    <p className="product-card__text">{p.description}</p>
                    {p.tags?.length > 0 && (
                      <div className="product-card__tags">
                        {p.tags.map((t) => <span key={t} className="product-tag">{t}</span>)}
                      </div>
                    )}
                    <span className="card__link product-card__more">View →</span>
                  </Link>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Other inventions */}
      {inventions.length > 0 && (
      <section className="section section-anchor" id="inventions">
        <div className="container">
          <Reveal>
            <SectionHeader
              title={<><span className="title-eyebrow">R&D</span><span className="gradient-text">Other Inventions</span></>}
              subtitle="Hardware, AI and research products from our labs."
            />
          </Reveal>
          <div className="grid grid--3">
            {inventions.map((p, i) => (
              <Reveal key={p.slug} delay={(i % 3) * 90}>
                <Tilt>
                  <div className="card product-card">
                    <div className="product-card__icon"><Icon name={p.icon} /></div>
                    <h3>{p.name}</h3>
                    <p className="product-card__tagline">{p.tagline}</p>
                    <p className="product-card__text">{p.description}</p>
                    {p.tags?.length > 0 && (
                      <div className="product-card__tags">
                        {p.tags.map((t) => <span key={t} className="product-tag">{t}</span>)}
                      </div>
                    )}
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
      )}

      <CTASection />
      <ContactSection />
    </>
  )
}
