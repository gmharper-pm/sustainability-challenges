import { useState } from 'react'
import { ChevronDown, ChevronLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ChallengeIcon } from '@/components/ChallengeIcon'
import { challengeColour } from '@/lib/colours'
import { CATEGORIES, EFFORTS, IMPACTS, PRESETS, TRIP_DISTANCES_KM, asksDistance, getPreset } from '@/data/presets'
import { canStart, presetHistory } from '@/lib/tracker'
import {
  estimateLabel, kindTag, lengthText, perTickLabel, presetImpact, presetPerTickKg, presetTicks, savingText,
} from '@/lib/format'

const KIND_ORDER = { daily: 0, weekly: 1, trip: 2 }
const byKind = (a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind]

// Start a challenge: presets by category, then a preset's detail with "Start".
export default function StartChallenge({ challenges, today, onStart, onBack }) {
  const [selectedId, setSelectedId] = useState(null)
  const [filter, setFilter] = useState({ category: '', impact: '', effort: '' })
  const full = !canStart(challenges, today)
  const matches = (p) =>
    (!filter.category || p.category === filter.category) &&
    (!filter.impact || presetImpact(p) === filter.impact) &&
    (!filter.effort || p.effort === filter.effort)
  const shown = CATEGORIES.map((cat) => ({ cat, presets: PRESETS.filter((p) => p.category === cat.id && matches(p)).sort(byKind) }))
    .filter((g) => g.presets.length > 0)
  const set = (key) => (e) => setFilter((f) => ({ ...f, [key]: e.target.value }))

  if (selectedId) {
    return (
      <PresetDetail
        preset={getPreset(selectedId)}
        today={today}
        history={presetHistory(challenges, selectedId, today)}
        full={full}
        onBack={() => setSelectedId(null)}
        onStart={onStart}
      />
    )
  }

  return (
    <div>
      <BackLink onClick={onBack}>Today</BackLink>
      <h1 className="font-heading text-[26px] font-bold">Start a challenge</h1>
      {full && <p className="mt-2 text-today">3 challenges running. Finish or stop one first.</p>}

      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Filters">
        <Pill label="Category" value={filter.category} onChange={set('category')} all="Category" options={CATEGORIES} />
        <Pill label="Impact" value={filter.impact} onChange={set('impact')} all="Impact" options={IMPACTS.map((i) => ({ id: i.id, short: i.name, name: `${i.name} (${i.note})` }))} />
        <Pill label="Effort" value={filter.effort} onChange={set('effort')} all="Effort" options={EFFORTS.map((e) => ({ ...e, short: `${e.name} effort` }))} />
      </div>

      {shown.length === 0 && (
        <p className="mt-4 text-muted-foreground">
          No challenges match.{' '}
          <button type="button" className="h-11 text-saved underline underline-offset-2" onClick={() => setFilter({ category: '', impact: '', effort: '' })}>
            Clear filters
          </button>
        </p>
      )}

      {shown.map(({ cat, presets }) => (
        <section key={cat.id} className="mt-[16px]" aria-labelledby={`cat-${cat.id}`}>
          <h2 id={`cat-${cat.id}`} className="mb-2 font-heading text-tag uppercase tracking-[0.15em] text-label">
            {cat.name}
          </h2>
          <ul className="rounded-card bg-surface px-4">
            {presets.map((p) => (
                <li key={p.id} className="border-divider not-first:border-t-2 not-first:border-dotted">
                  <PresetRow preset={p} today={today} history={presetHistory(challenges, p.id, today)} colour={challengeColour(PRESETS.indexOf(p))} onOpen={() => setSelectedId(p.id)} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

// A filter as a pill: shows a short label; a see-through native select on top does the picking,
// so it's easy to use on a phone. Highlighted when set.
function Pill({ label, value, onChange, all, options }) {
  const picked = options.find((o) => o.id === value)
  return (
    <label className={`relative flex h-11 items-center gap-1 rounded-full border-2 pl-3 pr-2 text-[13px] focus-within:outline-2 focus-within:outline-ring ${value ? 'border-saved text-saved' : 'border-divider'}`}>
      <span aria-hidden="true">{picked ? picked.short ?? picked.name : all}</span>
      <ChevronDown strokeWidth={1.8} className="size-4" aria-hidden="true" />
      <select aria-label={label} value={value} onChange={onChange} className="absolute inset-0 cursor-pointer appearance-none opacity-0 [&_option]:bg-surface [&_option]:text-foreground">
        <option value="">{`Any ${label.toLowerCase()}`}</option>
        {options.map((o) => (
          <option key={o.id} value={o.id}>{o.name}</option>
        ))}
      </select>
    </label>
  )
}

function PresetRow({ preset, today, history, colour, onOpen }) {
  const one = presetPerTickKg(preset)
  return (
    <button type="button" onClick={onOpen} className="flex w-full gap-3 py-[12px] text-left">
      <ChallengeIcon name={preset.icon} className={`mt-0.5 ${colour}`} />
      <span className="min-w-0 flex-1">
        <span className="block font-heading text-title leading-snug">{preset.name}</span>
        <Meta preset={preset} history={history} />
        <Savings preset={preset} perTickKg={one} today={today} tripKm={10} />
      </span>
    </button>
  )
}

function Meta({ preset, history }) {
  return (
    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-muted-foreground">
      <span>{lengthText(preset.weeks)}</span>
      <span aria-hidden="true">·</span>
      <span>{kindTag(preset)}</span>
      <span aria-hidden="true">·</span>
      <span>{preset.effort} effort</span>
      <span aria-hidden="true">·</span>
      <span>{IMPACTS.find((i) => i.id === presetImpact(preset))?.name.toLowerCase()}</span>
      {preset.kind === 'daily' && <span className="font-medium text-saved">grows every day</span>}
      {history?.running && <span className="font-medium text-today">running now</span>}
      {!history?.running && history?.doneCount > 0 && (
        <span className="font-medium text-sky">{history.doneCount === 1 ? 'done before' : `done ${history.doneCount}×`}</span>
      )}
    </span>
  )
}

function Savings({ preset, perTickKg, today, tripKm }) {
  return (
    <span className="mt-1.5 block space-y-0.5 text-[14px]">
      <span className="block">
        <span className="text-muted-foreground">{perTickLabel(preset, tripKm)}: </span>
        {savingText(perTickKg, today)}
      </span>
      <span className="block">
        <span className="text-muted-foreground">If completed: </span>
        {savingText(perTickKg * presetTicks(preset), today)}
      </span>
      {preset.rough && <span className="block text-tag uppercase tracking-[0.1em] text-label">Rough estimate</span>}
    </span>
  )
}

function PresetDetail({ preset, today, history, full, onBack, onStart }) {
  const needsKm = asksDistance(preset)
  const [km, setKm] = useState(needsKm ? 10 : null)
  const [ownKm, setOwnKm] = useState('')
  const [error, setError] = useState(null)
  const tripKm = ownKm !== '' ? Number(ownKm) : km
  const kmOk = !needsKm || (tripKm > 0 && tripKm <= 1000)
  const perTick = presetPerTickKg(preset, kmOk ? tripKm : 10)

  const start = () => {
    const r = onStart(preset, needsKm ? { tripKm } : {})
    if (!r.ok) setError(r.reason)
  }

  return (
    <div>
      <BackLink onClick={onBack}>All challenges</BackLink>
      <div className="rounded-card bg-surface p-4">
        <div className="flex items-start gap-3">
          <ChallengeIcon name={preset.icon} className="mt-1 text-saved" />
          <div>
            <h1 className="font-heading text-[22px] font-bold leading-tight">{preset.name}</h1>
            <Meta preset={preset} history={history} />
          </div>
        </div>
        {preset.detail && <p className="mt-3">{preset.detail}</p>}
        {history.doneCount > 0 && !history.running && (
          <p className="mt-3 text-[14px] text-muted-foreground">
            You've done this before. Starting again grows a new plant or tree alongside the old one.
          </p>
        )}

        {needsKm && (
          <fieldset className="mt-4 border-t-2 border-dotted border-divider pt-3">
            <legend className="sr-only">Trip distance</legend>
            <p className="font-heading text-tag uppercase tracking-[0.15em] text-label">Round trip distance</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TRIP_DISTANCES_KM.map((d) => (
                <button
                  key={d}
                  type="button"
                  aria-pressed={ownKm === '' && km === d}
                  onClick={() => { setKm(d); setOwnKm('') }}
                  className="h-11 min-w-14 rounded-full border-2 border-divider px-3 aria-pressed:border-saved aria-pressed:text-saved"
                >
                  {d} km
                </button>
              ))}
              <label className="flex h-11 items-center gap-1 rounded-full border-2 border-divider px-3 focus-within:border-saved">
                <span className="sr-only">Your own distance in km</span>
                <input
                  type="number"
                  inputMode="decimal"
                  min="1"
                  max="1000"
                  placeholder="Other"
                  value={ownKm}
                  onChange={(e) => setOwnKm(e.target.value)}
                  className="w-16 bg-transparent outline-none placeholder:text-muted-foreground"
                />
                <span className="text-muted-foreground">km</span>
              </label>
            </div>
            {!kmOk && <p className="mt-2 text-today">Enter a distance between 1 and 1,000 km.</p>}
          </fieldset>
        )}

        <div className="mt-4 border-t-2 border-dotted border-divider pt-3">
          <Savings preset={preset} perTickKg={perTick} today={today} tripKm={kmOk ? tripKm : 10} />
          <p className="mt-3 text-[13px] text-muted-foreground">
            {estimateLabel(preset)}. {preset.source}.
          </p>
        </div>
      </div>

      <Button
        className="mt-4 h-11 w-full text-[15px]"
        disabled={full || history.running || !kmOk}
        onClick={start}
      >
        {history.running ? 'Already running' : full ? 'Finish or stop one first' : history.doneCount > 0 ? 'Start again' : 'Start'}
      </Button>
      {error && <p className="mt-2 text-today">{error}</p>}
    </div>
  )
}

function BackLink({ onClick, children }) {
  return (
    <button type="button" onClick={onClick} className="-ml-1 mb-3 flex h-11 items-center gap-1 text-muted-foreground">
      <ChevronLeft strokeWidth={1.8} className="size-5" aria-hidden="true" />
      {children}
    </button>
  )
}
