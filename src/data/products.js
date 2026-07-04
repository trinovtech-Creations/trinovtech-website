// Trinovtech products, grouped for the /products page.
// `accent` colours the app-store-style icon tile; `mono` is the short monogram.
// Set appStore/playStore/url to real links when live (empty = "coming soon").
// `logo` (optional) is an image path in public/ used instead of the monogram.
// `screenshots` are image paths in public/ (empty shows placeholder phone frames).
// `rating` null = unreleased ("New"); set a number + `reviews` once live.

export const mobileApps = [
  {
    slug: 'brain-trainer',
    name: 'Brain Trainer',
    mono: 'BT',
    logo: '',
    accent: 'linear-gradient(135deg,#7c3aed,#4f46e5)',
    category: 'Productivity',
    tagline: 'Schedule your day',
    description:
      'Take control of your day with Brain Trainer. Plan and schedule your tasks, build focused routines and stay on top of everything with smart reminders — so you get more done with less stress.',
    highlights: ['Daily planner & scheduling', 'Smart reminders', 'Focus & habit tracking', 'Clean, simple interface'],
    rating: null,
    reviews: '',
    price: 'Free',
    appStore: '',
    playStore: '',
    screenshots: [],
  },
  {
    slug: 'calculator',
    name: 'Calculator',
    mono: 'C',
    logo: '',
    accent: 'linear-gradient(135deg,#334155,#0f172a)',
    category: 'Utilities',
    tagline: 'Digital locker',
    description:
      'A fully working calculator that doubles as a private vault. Hide your photos, videos and files behind a passcode — disguised as an everyday calculator that no one would think twice about.',
    highlights: ['Real, working calculator', 'Hidden private vault', 'Passcode & biometric lock', 'Secure photos, videos & files'],
    rating: null,
    reviews: '',
    price: 'Free',
    appStore: '',
    playStore: '',
    screenshots: [],
  },
  {
    slug: 'pill-reminder',
    name: 'Pill Reminder',
    mono: 'Rx',
    logo: '',
    accent: 'linear-gradient(135deg,#10b981,#0ea5e9)',
    category: 'Health & Fitness',
    tagline: 'Stay healthy',
    description:
      'Never miss a dose. Pill Reminder schedules your medications, sends timely reminders and helps you track adherence and refills — a simple way to stay on top of your health.',
    highlights: ['Medication schedules', 'Timely dose reminders', 'Refill alerts', 'Adherence tracking'],
    rating: null,
    reviews: '',
    price: 'Free',
    appStore: '',
    playStore: '',
    screenshots: [],
  },
]

export const getApp = (slug) => mobileApps.find((a) => a.slug === slug)

export const webApps = [
  {
    slug: 'examfactory',
    name: 'Examfactory',
    icon: 'chart',
    accent: 'linear-gradient(135deg,#2563eb,#7c3aed)',
    tagline: 'Scale up your study grade',
    description:
      'An online exam and study platform that helps students improve their grades — practice tests, question banks and performance analytics that show exactly where to focus.',
    highlights: ['Practice tests & mock exams', 'Rich question banks', 'Performance analytics', 'Spot & fix weak areas'],
    url: '',
    tags: ['Education', 'EdTech', 'Web App'],
    screenshots: [],
  },
  {
    slug: 'quickstore',
    name: 'QuickStore',
    icon: 'building',
    accent: 'linear-gradient(135deg,#0ea5e9,#10b981)',
    tagline: 'Setup a digital store in 2 minutes',
    description:
      'Launch an online store in minutes. QuickStore lets anyone set up a digital shop with products, payments and a ready-to-share storefront — no code, no hassle.',
    highlights: ['Store setup in minutes', 'Products & inventory', 'Payments built in', 'Shareable storefront'],
    url: '',
    tags: ['E-Commerce', 'SaaS', 'No-Code'],
    screenshots: [],
  },
]

export const getWebApp = (slug) => webApps.find((w) => w.slug === slug)

// Add hardware / AI inventions here when ready — the section hides while empty.
export const inventions = []
