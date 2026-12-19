// Unified professional line-icon set, themed in the brand navy→green gradient.
// Usage: <Icon name="cloud" />   |   <Icon name="twitter" mono />  (currentColor)
// Render <IconDefs /> once near the app root so icons can reference the gradient.

const PATHS = {
  ai: (
    <>
      <rect x="8" y="8" width="8" height="8" rx="1.5" />
      <rect x="10.5" y="10.5" width="3" height="3" rx="0.5" />
      <path d="M10 8V5M14 8V5M10 19v-3M14 19v-3M8 10H5M8 14H5M19 10h-3M19 14h-3" />
    </>
  ),
  iot: (
    <>
      <circle cx="12" cy="12" r="1.4" />
      <path d="M9 9a4.5 4.5 0 0 0 0 6M15 9a4.5 4.5 0 0 1 0 6" />
      <path d="M6.5 6.5a8 8 0 0 0 0 11M17.5 6.5a8 8 0 0 1 0 11" />
    </>
  ),
  cloud: <path d="M7.5 18a4 4 0 0 1-.3-8 5 5 0 0 1 9.6-1.4A3.8 3.8 0 0 1 17 18Z" />,
  chip: (
    <>
      <rect x="6" y="8" width="12" height="8" rx="1" />
      <path d="M10 8v8M14 8v8M8 16v2M12 16v2M16 16v2M8 8V6M12 8V6M16 8V6" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="13" r="7" />
      <path d="M12 13V9.5M12 13l3 1.5" />
      <path d="M9.5 3h5M12 3v3" />
    </>
  ),
  circuit: (
    <>
      <circle cx="6.5" cy="7" r="1.5" />
      <circle cx="17.5" cy="7" r="1.5" />
      <circle cx="17.5" cy="17" r="1.5" />
      <path d="M8 7h5l2 2v6.5M6.5 8.5V14l3 3h6.5" />
    </>
  ),
  mobile: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.5" />
      <path d="M11 18h2" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c2.6 2.6 2.6 15.4 0 18M12 3c-2.6 2.6-2.6 15.4 0 18" />
    </>
  ),
  tools: (
    <>
      <path d="M15.5 7.5a3.5 3.5 0 0 1 4.4-4.4l-2.6 2.6 1.5 1.5 2.6-2.6a3.5 3.5 0 0 1-4.4 4.4l-7.1 7.1a2 2 0 1 1-2.8-2.8z" />
    </>
  ),
  building: (
    <>
      <rect x="6" y="3" width="12" height="18" rx="1" />
      <path d="M9 7h2M13 7h2M9 11h2M13 11h2M10 21v-3h4v3" />
    </>
  ),
  rocket: (
    <>
      <path d="M12 3c3 1.6 5 5 5 9l-2.4 2.4H9.4L7 12c0-4 2-7.4 5-9Z" />
      <circle cx="12" cy="10" r="1.6" />
      <path d="M9.4 14.4 7 17M14.6 14.4 17 17M10.5 18c-.6 1-.6 2 0 3M13.5 18c.6 1 .6 2 0 3" />
    </>
  ),
  users: (
    <>
      <circle cx="9" cy="9" r="3" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M15.5 6.4a3 3 0 0 1 0 5.7M16 14.2a5.5 5.5 0 0 1 4.5 4.8" />
    </>
  ),
  chart: (
    <>
      <path d="M5 5v14h14" />
      <path d="M8 14l3-3 2 2 4.5-4.5" />
      <path d="M14.5 8.5H18v3.5" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.6M12 18.4V21M21 12h-2.6M5.6 12H3M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8M18.4 18.4l-1.8-1.8M7.4 7.4 5.6 5.6" />
    </>
  ),
  shield: (
    <>
      <path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ),
  bolt: <path d="M13 3 5 13h6l-2 8 8-11h-6z" />,
  target: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  eye: (
    <>
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  gem: (
    <>
      <path d="M6 3h12l3 5-9 13L3 8z" />
      <path d="M3 8h18M9 3l-1 5 4 13 4-13-1-5" />
    </>
  ),
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3.5 6.5 12 13l8.5-6.5" />
    </>
  ),
  phone: (
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
  ),
  whatsapp: (
    <>
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21s7-6 7-11a7 7 0 0 0-14 0c0 5 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  instagram: (
    <>
      <rect x="4" y="4" width="16" height="16" rx="4.5" />
      <circle cx="12" cy="12" r="3.5" />
      <path d="M16.5 7.5v.01" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M7.5 10.5V16M7.5 7.5v.01M11 16v-5.5M11 13a2 2 0 0 1 4 0V16" />
    </>
  ),
  twitter: <path d="M5 5l14 14M19 5 5 19" />,
  tiktok: (
    <>
      <path d="M14 4v9.5a3.5 3.5 0 1 1-3-3.47" />
      <path d="M14 4a4.5 4.5 0 0 0 4.5 4.5" />
    </>
  ),
  dot: <circle cx="12" cy="12" r="3" />,

  // ===== Service icons (one per service) =====
  sparkles: (
    <>
      <path d="M11 3l1.8 4.7L17.5 9.5l-4.7 1.8L11 16l-1.8-4.7L4.5 9.5l4.7-1.8z" />
      <path d="M18 14v4M16 16h4" />
    </>
  ),
  robot: (
    <>
      <rect x="5" y="8" width="14" height="10" rx="2" />
      <circle cx="12" cy="5" r="1" />
      <path d="M12 6v2M4 13H3M21 13h-1" />
      <circle cx="9.5" cy="13" r="1" />
      <circle cx="14.5" cy="13" r="1" />
    </>
  ),
  network: (
    <>
      <circle cx="6" cy="6" r="2" />
      <circle cx="18" cy="6" r="2" />
      <circle cx="12" cy="18" r="2" />
      <path d="M7.5 7.5 11 16M16.5 7.5 13 16M8 6h8" />
    </>
  ),
  message: (
    <>
      <path d="M5 5h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" />
      <path d="M9 9.5h6M9 12h4" />
    </>
  ),
  code: <path d="M9 8l-4 4 4 4M15 8l4 4-4 4" />,
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 2.5L7 14M12.5 14H16" />
    </>
  ),
  migrate: (
    <>
      <path d="M3 8h11M10 4l4 4-4 4" />
      <path d="M21 16H10M14 12l-4 4 4 4" />
    </>
  ),
  cube: (
    <>
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M4 7.5l8 4.5 8-4.5M12 12v9" />
    </>
  ),
  infinity: (
    <path d="M8.5 9.5a2.5 2.5 0 1 0 0 5c1.7 0 2.5-1.2 3.5-2.5s1.8-2.5 3.5-2.5a2.5 2.5 0 0 1 0 5c-1.7 0-2.5-1.2-3.5-2.5S10.2 9.5 8.5 9.5z" />
  ),
  server: (
    <>
      <rect x="4" y="4" width="16" height="6" rx="1" />
      <rect x="4" y="14" width="16" height="6" rx="1" />
      <path d="M7.5 7h.01M7.5 17h.01" />
    </>
  ),
  layers: (
    <>
      <path d="M12 3l9 5-9 5-9-5z" />
      <path d="M3 13l9 5 9-5" />
    </>
  ),
  braces: (
    <>
      <path d="M9 4c-1.7 0-2 1.2-2 3s-.5 2.5-2 2.5c1.5 0 2 .7 2 2.5s.3 3 2 3" />
      <path d="M15 4c1.7 0 2 1.2 2 3s.5 2.5 2 2.5c-1.5 0-2 .7-2 2.5s-.3 3-2 3" />
    </>
  ),
  workflow: (
    <>
      <rect x="3" y="4" width="6" height="5" rx="1" />
      <rect x="15" y="15" width="6" height="5" rx="1" />
      <path d="M6 9v4a2 2 0 0 0 2 2h7" />
    </>
  ),
  blueprint: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <circle cx="14" cy="14" r="3" />
      <path d="M8 7h8M8 11h3" />
    </>
  ),
  flask: (
    <>
      <path d="M9 3h6M10 3v6l-4.3 7.6A1.5 1.5 0 0 0 7 19h10a1.5 1.5 0 0 0 1.3-2.4L14 9V3" />
      <path d="M7.5 15h9" />
    </>
  ),
  wave: <path d="M3 14c1.5 0 1.5-4 3-4s1.5 4 3 4 1.5-4 3-4 1.5 4 3 4 1.5-4 3-4" />,
  factory: (
    <>
      <path d="M3 21V11l4 2.5V11l4 2.5V11l4 2.5V8h2v13z" />
      <path d="M2 21h20M7 17h.01M11 17h.01M15 17h.01" />
    </>
  ),
  apple: (
    <>
      <path d="M17 13.4c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3.1-1.6-1.3-.1-2.6.8-3.2.8s-1.7-.75-2.8-.75c-1.4 0-2.7.85-3.5 2.15-1.5 2.6-.4 6.4 1.1 8.5.7 1 1.5 2.15 2.6 2.1 1-.05 1.4-.65 2.7-.65s1.6.65 2.7.65 1.9-1 2.6-2c.55-.85.85-1.65.85-1.7 0-.02-1.65-.65-1.65-2.45z" />
      <path d="M14.6 6.6c.55-.7 1-1.65.85-2.6-.85.05-1.9.6-2.5 1.3-.5.6-1 1.6-.85 2.5.9.05 1.85-.45 2.5-1.2z" />
    </>
  ),
  // the parts of fufu: the console (its screen unit), the keypad joystick and the slots (the cubes use `cube`)
  console: (
    <>
      <rect x="4" y="5" width="16" height="11" rx="1.8" />
      <path d="M8 9h5M8 12h8M12 16v3.5M8.5 19.5h7" />
    </>
  ),
  joystick: (
    <>
      <rect x="3.5" y="14" width="17" height="6" rx="2" />
      <circle cx="8.5" cy="6" r="2.2" />
      <path d="M8.5 8.2V14M14 17h.01M17 17h.01" />
    </>
  ),
  slots: (
    <>
      <rect x="3" y="8" width="18" height="8" rx="1.8" />
      <rect x="5.4" y="10.4" width="3.2" height="3.2" rx="0.5" />
      <rect x="10.4" y="10.4" width="3.2" height="3.2" rx="0.5" />
      <rect x="15.4" y="10.4" width="3.2" height="3.2" rx="0.5" />
    </>
  ),
  playstore: (
    <>
      <path d="M5 3.2l13 8.8-13 8.8z" />
      <path d="M5 3.2l9.5 8.8L5 20.8" />
    </>
  ),
}

export function IconDefs() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
      <defs>
        <linearGradient id="tnt-icon-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#163a5c" />
          <stop offset="1" stopColor="#1e7d5a" />
        </linearGradient>
      </defs>
    </svg>
  )
}

export default function Icon({ name, size = 24, mono = false, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={mono ? 'currentColor' : 'url(#tnt-icon-grad)'}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name] || PATHS.dot}
    </svg>
  )
}
