import Aurora from './Aurora.jsx'

// Fixed animated background shared by the home slides and the main pages:
// drifting aurora blobs, a slowly panning dot grid and rising particles.
function Particles() {
  return (
    <div className="ov-particles" aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => (
        <span
          key={i}
          style={{
            left: `${(i * 37) % 100}%`,
            animationDuration: `${14 + (i % 7) * 3}s`,
            animationDelay: `${-(i * 1.7)}s`,
            width: `${3 + (i % 4)}px`,
            height: `${3 + (i % 4)}px`,
          }}
        />
      ))}
    </div>
  )
}

export default function AnimatedBackdrop() {
  return (
    <div className="ov-bg" aria-hidden="true">
      <Aurora variant="brand" />
      <div className="ov-grid-bg" />
      <Particles />
    </div>
  )
}
