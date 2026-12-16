import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import Logo from './Logo.jsx'
import SystemTheme from './SystemTheme.jsx'

// Every item is a slide on the one-page home (/#id).
const links = [
  { id: 'home', label: 'Home', to: '/' },
  { id: 'services', label: 'Services', to: '/#services' },
  { id: 'solutions', label: 'Solutions', to: '/#solutions' },
  { id: 'work', label: 'Work', to: '/#work' },
  { id: 'products', label: 'Products', to: '/#products' },
  { id: 'about', label: 'About', to: '/#about' },
]

// Detail pages keep their parent item highlighted (e.g. /services/ai → Services).
const sectionForPath = (path) => {
  if (path.startsWith('/services') || path.startsWith('/technologies')) return 'services'
  if (path.startsWith('/solutions') || path.startsWith('/industries')) return 'solutions'
  if (path.startsWith('/work') || path.startsWith('/projects')) return 'work'
  if (path.startsWith('/products')) return 'products'
  if (path.startsWith('/about') || path.startsWith('/why-choose-us') || path.startsWith('/how-we-work')) return 'about'
  return null
}

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const path = location.pathname

  // On the home page the slides report which section is on screen.
  const [slideId, setSlideId] = useState(null)
  useEffect(() => {
    const on = (e) => setSlideId(e.detail)
    window.addEventListener('tnt:slide', on)
    return () => window.removeEventListener('tnt:slide', on)
  }, [])
  const current = path === '/' ? (slideId === 'contact' ? null : slideId || 'home') : sectionForPath(path)
  const isActive = (id) => id === current

  // On the home page, scroll to the slide directly (also when the hash is unchanged).
  const goTo = (e, id) => {
    setOpen(false)
    if (path !== '/') return
    e.preventDefault()
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
  }

  // Add a solid background once the page is scrolled past the hero.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // "Contact Us" jumps to the contact slide on the home page; from a detail
  // page it opens the home page there.
  const goContact = (e) => {
    e.preventDefault()
    setOpen(false)
    const el = document.getElementById('contact')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
    else navigate('/#contact')
  }

  // Lock body scroll and close on Escape while the mobile drawer is open.
  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <div className="container navbar__inner">
        <Logo />

        <nav className={`nav ${open ? 'nav--open' : ''}`} aria-label="Primary">
          {links.map((l, i) => (
            <Link
              key={l.id}
              to={l.to}
              className={`nav__link ${isActive(l.id) ? 'active' : ''}`}
              style={{ '--i': i }}
              onClick={(e) => goTo(e, l.id)}
            >
              {l.label}
            </Link>
          ))}
          <a href="/#contact" className="btn btn--primary nav__cta" style={{ '--i': links.length }} onClick={goContact}>Contact Us</a>
        </nav>

        <SystemTheme />

        <button
          className={`hamburger ${open ? 'hamburger--active' : ''}`}
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          <span /><span /><span />
        </button>

        <div
          className={`nav__scrim ${open ? 'nav__scrim--show' : ''}`}
          aria-hidden="true"
        />
      </div>
    </header>
  )
}
