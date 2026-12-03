import { useState } from 'react'
import { X } from 'lucide-react'
import { CountUp } from '@/components/CountUp'
import { GHOSTS, GhostPlant, Plant } from '@/components/Plant'
import { groundColour } from '@/lib/colours'
import { kgText, savingText } from '@/lib/format'
import { greenness, growth, growthKg, hash, layout } from '@/lib/growth'
import { totalSavedKg } from '@/lib/tracker'
import { plantDetails } from '@/lib/views'

const W = 360
const H = 420
const HORIZON = 100
const FOLIAGE = ['#5FD3A8', '#4CBF95', '#79DDB6']
const GRASS = '#3E8E63'

// Forest tab: the whole forest, total on top. Tap a plant or tree for its details. No ticking here.
export default function Forest({ challenges, today }) {
  const [selectedId, setSelectedId] = useState(null)
  const total = totalSavedKg(challenges)
  const t = greenness(total)
  const selected = challenges.find((c) => c.id === selectedId)

  // Oldest first keep their spot; each one's footprint grows with its size so they don't hide each other.
  const ordered = [...challenges].sort((a, b) => a.startKey.localeCompare(b.startKey) || a.id.localeCompare(b.id))
  const spots = layout(ordered.map((c) => c.id), (id) => {
    const g = growth(challenges.find((c) => c.id === id))
    return 0.04 + 0.05 * g.scale
  })
  // x across, depth into the scene (further back = higher and smaller).
  const placed = ordered
    .map((c) => {
      const { x, depth } = spots[c.id]
      const near = 0.65 + 0.45 * depth
      return { c, g: growth(c), kg: growthKg(c), x: 24 + x * (W - 48), y: HORIZON + 30 + depth * (H - HORIZON - 50), near }
    })
    .sort((a, b) => a.y - b.y)

  return (
    <div>
      <p className="font-heading text-tag uppercase tracking-[0.15em] text-label">Your forest</p>
      <CountUp kg={total} unit className="block font-heading text-hero font-bold leading-none text-saved" />
      <p className="mt-2 text-muted-foreground">
        {total > 0 ? `That's ${savingText(total, today)}` : 'Barren ground for now. Start a challenge to plant your first sapling.'}
      </p>

      <div className="mt-4 overflow-hidden rounded-card bg-surface">
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="group" aria-label={`Forest with ${challenges.length} plants and trees`}>
          <rect x="0" y={HORIZON} width={W} height={H - HORIZON} fill={groundColour(t)} style={{ transition: 'fill 800ms' }} />
          {t < 0.15 &&
            [50, 140, 230, 310, 95, 270].map((x, i) => (
              <path key={i} d={`M${x - 10} ${HORIZON + 40 + i * 30} q10 -5 20 0`} fill="#4A3A2A" />
            ))}
          {challenges.length === 0 && (
            <>
              {GHOSTS.map((g, i) => (
                <GhostPlant key={i} x={24 + g.x * (W - 48)} groundY={HORIZON + 90 + (i % 2) * 60} type={g.type} scale={g.s * 2} />
              ))}
              <text x={W / 2} y={H - 40} textAnchor="middle" fill="#EEF2F5" fontSize="15" fontFamily="DM Sans, system-ui">
                Your forest grows here
              </text>
            </>
          )}
          {/* Grass spreads around each addition, more for bigger ones */}
          {placed.map(({ c, kg, x, y, near }) => (
            <ellipse key={`grass-${c.id}`} cx={x} cy={y + 2} rx={(14 + Math.min(kg, 150) * 0.35) * near} ry={(5 + Math.min(kg, 150) * 0.1) * near} fill={GRASS} opacity="0.9" />
          ))}
          {placed.map(({ c, g, x, y, near }) => {
            const d = plantDetails(c, today)
            const isSel = c.id === selectedId
            const open = () => setSelectedId(isSel ? null : c.id)
            return (
              <g
                key={c.id}
                role="button"
                tabIndex={0}
                aria-label={`${d.name}: ${g.type === 'tree' ? 'tree' : 'plant'}, ${kgText(d.savedKg)} saved, ${d.statusText.toLowerCase()}`}
                aria-pressed={isSel}
                onClick={open}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), open())}
                className="cursor-pointer outline-none [&:focus-visible>ellipse]:stroke-sky"
              >
                <ellipse cx={x} cy={y - 18 * near * g.scale} rx={22 * near} ry={26 * near * Math.max(g.scale, 0.8)} fill="transparent" stroke={isSel ? '#E8A9A0' : 'transparent'} strokeWidth="2" strokeDasharray="3 3" />
                <Plant x={x} groundY={y} type={g.type} scale={Math.max(g.scale, 0.3) * 1.35 * near} colour={FOLIAGE[hash(c.id) % FOLIAGE.length]} />
              </g>
            )
          })}
        </svg>
      </div>

      {selected ? (
        <Details ch={selected} today={today} onClose={() => setSelectedId(null)} />
      ) : (
        challenges.length > 0 && <p className="mt-3 text-center text-[14px] text-muted-foreground">Tap a plant or tree to see its story.</p>
      )}
    </div>
  )
}

function Details({ ch, today, onClose }) {
  const d = plantDetails(ch, today)
  const statusColour = { running: 'text-saved', finished: 'text-sky', stopped: 'text-today' }[d.status]
  return (
    <section aria-label={`${d.name} details`} className="mt-4 rounded-card bg-surface p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className={`font-heading text-tag uppercase tracking-[0.15em] ${statusColour}`}>{d.statusText}</p>
          <h2 className="font-heading text-title leading-snug">{d.name}</h2>
        </div>
        <button type="button" onClick={onClose} aria-label="Close details" className="-m-2 grid size-11 place-items-center text-muted-foreground">
          <X strokeWidth={1.8} className="size-5" aria-hidden="true" />
        </button>
      </div>
      <dl className="mt-3 space-y-2 border-t-2 border-dotted border-divider pt-3 text-[14px]">
        <Row label="CO2 saved">
          <span className="text-saved">{kgText(d.savedKg)}</span>
          {d.rough && <span className="ml-2 text-tag uppercase tracking-[0.1em] text-label">Rough estimate</span>}
        </Row>
        <Row label="That's">{d.savedKg > 0 ? savingText(d.savedKg, today).replace(/ \(.*\)$/, '') : 'nothing yet'}</Row>
        <Row label="Duration">{d.duration}</Row>
        <Row label="Done">{d.progress}</Row>
      </dl>
    </section>
  )
}

function Row({ label, children }) {
  return (
    <div className="flex gap-3">
      <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}
