import { Fragment } from 'react'

// Heading text whose words rise in one after another. The animation runs when
// an ancestor has `is-active` (home slides) or `is-visible` (scroll reveal).
// `start` offsets the stagger slot of the first word.
const d = (n) => ({ '--d': n })

export default function Words({ text, start = 0, className = '' }) {
  // The space sits between the inline-block words, so it is not collapsed.
  return text.split(' ').map((w, i, all) => (
    <Fragment key={i}>
      <span className={`ov-word ${className}`} style={d(start + i)}>
        <span className="ov-word__in">{w}</span>
      </span>
      {i < all.length - 1 && ' '}
    </Fragment>
  ))
}
