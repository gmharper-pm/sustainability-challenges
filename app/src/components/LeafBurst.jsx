// A small burst of leaves when a challenge finishes. Flat shapes, plays once (off with reduced motion).

const LEAVES = 9
const COLOURS = ['#5FD3A8', '#79DDB6', '#4CBF95']

export function LeafBurst({ className = '' }) {
  return (
    <span aria-hidden="true" className={`pointer-events-none absolute inset-0 grid place-items-center ${className}`}>
      {Array.from({ length: LEAVES }, (_, i) => {
        const angle = (i / LEAVES) * 2 * Math.PI - Math.PI / 2
        const dist = 34 + (i % 3) * 10
        return (
          <svg
            key={i}
            viewBox="0 0 10 10"
            className="leaf-burst absolute size-3"
            style={{
              '--dx': `${Math.cos(angle) * dist}px`,
              '--dy': `${Math.sin(angle) * dist}px`,
              '--rot': `${(i * 67) % 360}deg`,
              animationDelay: `${(i % 3) * 40}ms`,
            }}
          >
            <path d="M5 0 C9 3 9 7 5 10 C1 7 1 3 5 0 Z" fill={COLOURS[i % COLOURS.length]} />
          </svg>
        )
      })}
    </span>
  )
}
