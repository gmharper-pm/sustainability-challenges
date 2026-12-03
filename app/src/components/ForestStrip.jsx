// The forest preview on Today: a strip of ground with every challenge's sapling or addition.
// Tapping it opens the Forest tab.

import { growth, greenness, layout } from '@/lib/growth'
import { GHOSTS, GhostPlant, Plant } from './Plant'
import { groundColour } from '@/lib/colours'

const W = 340
const H = 96
const GROUND = 70

export function ForestStrip({ challenges, totalKg, onOpen }) {
  const t = greenness(totalKg)
  // Same spots as the Forest tab, so the preview matches the full forest.
  const ordered = [...challenges].sort((a, b) => a.startKey.localeCompare(b.startKey) || a.id.localeCompare(b.id))
  const spots = layout(ordered.map((c) => c.id), (id) => 0.04 + 0.05 * growth(challenges.find((c) => c.id === id)).scale)
  const items = ordered.sort((a, b) => spots[a.id].depth - spots[b.id].depth)
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={challenges.length ? `Your forest: ${challenges.length} growing. Open the forest` : 'Your forest: barren ground. Open the forest'}
      className="mt-4 block w-full overflow-hidden rounded-card bg-surface"
    >
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden="true">
        <rect x="0" y={GROUND} width={W} height={H - GROUND} fill={groundColour(t)} style={{ transition: 'fill 800ms' }} />
        {t < 0.15 &&
          [40, 120, 210, 290].map((x) => <path key={x} d={`M${x - 8} ${GROUND} q8 -4 16 0`} fill="#4A3A2A" />)}
        {challenges.length === 0 && (
          <>
            {GHOSTS.map((g, i) => (
              <GhostPlant key={i} x={20 + g.x * (W - 40)} groundY={GROUND + 2} type={g.type} scale={g.s * 1.2} />
            ))}
            <text x={W / 2} y={GROUND + 18} textAnchor="middle" fill="#EEF2F5" fontSize="11" fontFamily="DM Sans, system-ui">
              Your forest grows here
            </text>
          </>
        )}
        {items.map((c) => {
          const { x, depth } = spots[c.id]
          const g = growth(c)
          return <Plant key={c.id} x={20 + x * (W - 40)} groundY={GROUND + 4 + depth * 14} type={g.type} scale={Math.max(g.scale, 0.3) * 1.3} />
        })}
      </svg>
    </button>
  )
}
