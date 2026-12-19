// Trinovtech's own products, shown on the home slides and the Products page.
// TODO: one-line description (and a link) for each, from the owner.
export const ourProducts = [
  { name: 'Spixaa', icon: 'rocket', text: '' },
  { name: 'Eduspik', icon: 'users', text: '' },
  { name: 'AstroSprit', icon: 'sparkles', text: '' },
  { name: 'Digital Trainer', icon: 'ai', text: '' },
]

// The product that is on its way, made together with a partner company. It is
// shown above the others on the Products slide. The wording follows the
// partner's own description of the product; the name is written in small
// letters, as they write it.
export const comingProduct = {
  name: 'fufu',
  icon: 'cube',
  status: 'Coming soon to market',
  page: '/fufu', // its own page
  partner: 'Outside Frog Pvt Ltd',
  text: 'A learning console for young children, with a screen, sound and cubes they can hold. Phonics, maths and science for Grades 1 to 5, learned by hand. Up to four children share one fufu.',
  parts: [
    { name: 'Console', icon: 'console' },
    { name: 'Keypad joystick', icon: 'joystick' },
    { name: 'Slots', icon: 'slots' },
    { name: 'Cubes', icon: 'cube' },
  ],
  contact: { name: 'Mr. Arjun', phone: '+91 90088 55987', tel: '+919008855987' },
}

// The second product made with the same partner: a coding and robotics kit.
export const socoProduct = {
  name: 'SoCo',
  full: 'Solid Coding',
  icon: 'braces',
  status: 'Coming soon to market',
  page: '/soco',
  partner: 'Outside Frog Pvt Ltd',
  text: 'A coding and robotics kit where every line of code is a block children hold. For ages 10 and up, in any language, without a computer.',
  contact: comingProduct.contact,
}

// The products made with partners, in the order the Products slide shows them.
export const partnerProducts = [
  { ...comingProduct, short: 'A learning console for Grades 1 to 5: phonics, maths and science with cubes children hold.' },
  { ...socoProduct, short: 'A coding and robotics kit for ages 10+: every line of code is a block children hold.' },
]
