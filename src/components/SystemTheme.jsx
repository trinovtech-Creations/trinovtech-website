import { useEffect } from 'react'

// The site always follows the device's light/dark setting (no manual toggle).
// index.html sets <html data-theme> before first paint; this keeps it in sync
// if the device switches theme while the page is open.
const META_COLOR = { dark: '#0b1220', light: '#163a5c' }

export default function SystemTheme() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const theme = mq.matches ? 'dark' : 'light'
      document.documentElement.setAttribute('data-theme', theme)
      const meta = document.querySelector('meta[name="theme-color"]')
      if (meta) meta.setAttribute('content', META_COLOR[theme])
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [])
  return null
}
