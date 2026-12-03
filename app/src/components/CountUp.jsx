// Counts a kg number up (or down) to its new value with a short animation.

import { useEffect, useRef, useState } from 'react'
import { kgText } from '@/lib/format'

// unit: also show a smaller "CO₂" after the number (for the big totals).
export function CountUp({ kg, className, unit = false }) {
  const [shown, setShown] = useState(kg)
  const from = useRef(kg)
  const cur = useRef(kg)

  useEffect(() => {
    const start = from.current
    const reduce = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce || start === kg) {
      from.current = kg
      cur.current = kg
      setShown(kg)
      return
    }
    const t0 = performance.now()
    let raf
    const step = (now) => {
      const p = Math.min((now - t0) / 700, 1)
      const eased = 1 - (1 - p) ** 3
      cur.current = start + (kg - start) * eased
      setShown(cur.current)
      if (p < 1) raf = requestAnimationFrame(step)
      else from.current = kg
    }
    raf = requestAnimationFrame(step)
    return () => {
      cancelAnimationFrame(raf)
      from.current = cur.current
    }
  }, [kg])

  return (
    <span className={className} aria-live="polite" aria-label={unit ? `${kgText(kg)} CO2` : kgText(kg)}>
      {kgText(shown)}
      {unit && <span className="ml-2 text-[0.45em] font-medium">CO₂</span>}
    </span>
  )
}
