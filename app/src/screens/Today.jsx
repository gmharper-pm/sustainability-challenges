import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { ChallengeIcon } from '@/components/ChallengeIcon'
import { CountUp } from '@/components/CountUp'
import { ForestStrip } from '@/components/ForestStrip'
import { LeafBurst } from '@/components/LeafBurst'
import { DailyTicks, TripCounter, WeeklyTicks } from '@/components/Tickers'
import { challengeColour } from '@/lib/colours'
import { kgText, savingText } from '@/lib/format'
import { canStart, markSeen, needsDailyNudge, running, savedKg, stop, tick, totalSavedKg, unseenEndings, untick } from '@/lib/tracker'
import { growth } from '@/lib/growth'
import { progressText } from '@/lib/views'

// Today tab: total saved, forest preview, running challenges to tick.
export default function Today({ challenges, today, update, onAdd, onOpenForest, onOpenData }) {
  const total = totalSavedKg(challenges)
  const list = running(challenges, today)
  const [flash, setFlash] = useState(null) // { id, text } after a tick
  const [note, setNote] = useState(null) // a line under the list after stopping
  const finished = unseenEndings(challenges, today)[0]

  useEffect(() => {
    if (!flash) return
    const t = setTimeout(() => setFlash(null), 4000)
    return () => clearTimeout(t)
  }, [flash])

  const onTick = (ch, key) => {
    const r = update(ch.id, (c) => tick(c, key, today))
    if (r.ok) setFlash({ id: ch.id, text: `+${kgText(ch.frozen.co2PerTick)}: ${savingText(ch.frozen.co2PerTick, today).replace(/ \(.*\)$/, '')}` })
  }
  const onUntick = (ch, key) => {
    const r = update(ch.id, (c) => untick(c, key, today))
    if (r.ok) setFlash({ id: ch.id, text: 'Tick undone' })
  }
  const onStop = (ch) => {
    const r = update(ch.id, (c) => stop(c, today))
    if (r.ok) setNote(`Stopped "${ch.frozen.name}". Its CO2 saved stays in your forest.`)
  }

  const firstVisit = challenges.length === 0

  return (
    <div>
      {firstVisit && (
        <header className="mb-5">
          <h1 className="font-heading text-[26px] font-bold leading-tight">Small swaps. A growing forest.</h1>
          <p className="mt-2 text-muted-foreground">
            Set yourself a sustainability challenge, like no beef for 2 months or biking to your hobby, and see the CO₂ you save add up in
            everyday terms. No guilt, just progress you can see.
          </p>
        </header>
      )}
      <p className="font-heading text-tag uppercase tracking-[0.15em] text-label">Saved so far</p>
      <CountUp kg={total} unit className="block font-heading text-hero font-bold leading-none text-saved" />
      <p className="mt-2 text-muted-foreground">
        {total > 0 ? `That's ${savingText(total, today)}` : 'Start a challenge to plant your first sapling'}
      </p>

      <ForestStrip challenges={challenges} totalKg={total} onOpen={onOpenForest} />

      {finished && (
        <FinishedCard
          key={finished.id}
          ch={finished}
          today={today}
          onSee={() => { update(finished.id, markSeen); onOpenForest() }}
          onDismiss={() => update(finished.id, markSeen)}
        />
      )}

      {list.length > 0 && (
        <section className="mt-[16px]" aria-labelledby="running-heading">
          <h2 id="running-heading" className="mb-2 font-heading text-tag uppercase tracking-[0.15em] text-label">
            Running challenges
          </h2>
          <ul className="rounded-card bg-surface px-4" aria-label="Running challenges">
            {list.map((ch, i) => (
              <li key={ch.id} className="border-divider py-[12px] not-first:border-t-2 not-first:border-dotted">
                <RunningChallenge
                  ch={ch}
                  today={today}
                  colour={challengeColour(i)}
                  flash={flash?.id === ch.id ? flash.text : null}
                  onTick={(key) => onTick(ch, key)}
                  onUntick={(key) => onUntick(ch, key)}
                  onStop={() => onStop(ch)}
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {note && <p className="mt-3 text-[14px] text-muted-foreground" role="status">{note}</p>}

      {needsDailyNudge(challenges, today) && (
        <p className="mt-3 text-[14px] text-muted-foreground">Tip: a daily challenge grows your forest every day.</p>
      )}

      {firstVisit && <HowItWorks />}

      {canStart(challenges, today) && (
        <Button className="mt-4 h-11 w-full text-[15px]" onClick={onAdd}>
          {list.length === 0 ? 'Start a challenge' : 'Add a challenge'}
        </Button>
      )}

      <div className="mt-8 text-center">
        <button type="button" onClick={onOpenData} className="h-11 text-[14px] text-muted-foreground underline underline-offset-2">
          Your data
        </button>
      </div>
    </div>
  )
}

const STEPS = [
  ['Pick a challenge', 'Food, travel, home and more. Up to 3 at once.'],
  ['Tick it off', 'Each day, week or trip you do it. Every tick shows the CO₂ you saved.'],
  ['Grow your forest', 'Each challenge plants a sapling that grows as you tick, into a plant or a tree.'],
]

function HowItWorks() {
  return (
    <section className="mt-5" aria-labelledby="how-heading">
      <h2 id="how-heading" className="mb-2 font-heading text-tag uppercase tracking-[0.15em] text-label">How it works</h2>
      <ol className="space-y-3 rounded-card bg-surface p-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="flex gap-3">
            <span className="grid size-7 shrink-0 place-items-center rounded-full border-2 border-saved font-heading text-[13px] text-saved" aria-hidden="true">
              {i + 1}
            </span>
            <span>
              <span className="block font-heading text-title leading-snug">{title}</span>
              <span className="block text-[14px] text-muted-foreground">{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

// Shown once when a challenge finishes: it's done and now part of the forest.
function FinishedCard({ ch, today, onSee, onDismiss }) {
  const saved = savedKg(ch)
  const kind = growth(ch).type === 'tree' ? 'a tree' : 'a plant'
  return (
    <section aria-label={`Finished: ${ch.frozen.name}`} className="relative mt-4 overflow-visible rounded-card border-2 border-saved bg-surface p-4">
      <LeafBurst />
      <p className="font-heading text-tag uppercase tracking-[0.15em] text-saved">Finished</p>
      <h2 className="font-heading text-title leading-snug">{ch.frozen.name}</h2>
      <p className="mt-1 text-[14px] text-muted-foreground">
        {saved > 0 ? `${kgText(saved)} saved, ${savingText(saved, today).replace(/ \(.*\)$/, '')}. It's now ${kind} in your forest.` : `It's now ${kind} in your forest.`}
      </p>
      <div className="mt-3 flex gap-2">
        <Button className="h-11 flex-1" onClick={onSee}>See it</Button>
        <Button variant="outline" className="h-11 flex-1" onClick={onDismiss}>Nice</Button>
      </div>
    </section>
  )
}

function RunningChallenge({ ch, today, colour, flash, onTick, onUntick, onStop }) {
  const [confirming, setConfirming] = useState(false)
  const saved = savedKg(ch)
  const Ticker = { daily: DailyTicks, weekly: WeeklyTicks, trip: TripCounter }[ch.frozen.kind]
  return (
    <article aria-label={ch.frozen.name}>
      <div className="flex items-start gap-3">
        <ChallengeIcon name={ch.frozen.icon} className={`mt-0.5 ${colour}`} />
        <div className="min-w-0 flex-1">
          <h3 className="font-heading text-title leading-snug">{ch.frozen.name}</h3>
          <p className="text-[13px] text-muted-foreground">{progressText(ch)}</p>
        </div>
        <CountUp kg={saved} className="font-heading text-title text-saved" />
      </div>
      <p className="mt-1 pl-9 text-[14px] text-muted-foreground">
        {saved > 0 ? savingText(saved, today).replace(/ \(.*\)$/, '').replace(/^like/, 'Like') : 'Nothing saved yet'}
        {ch.frozen.rough && <span className="ml-2 text-tag uppercase tracking-[0.1em] text-label">Rough estimate</span>}
      </p>
      <Ticker ch={ch} today={today} onTick={onTick} onUntick={onUntick} />
      <p className="mt-2 min-h-5 text-[14px] text-saved" aria-live="polite">{flash}</p>
      {confirming ? (
        <div role="group" aria-label="Stop this challenge?" className="mt-1 rounded-card border-2 border-dotted border-divider p-3">
          <p className="text-[14px]">
            {saved > 0 ? `Stop this challenge? Your ${kgText(saved)} of CO2 saved stays in your forest.` : 'Stop this challenge? Its sapling stays in your forest.'}
          </p>
          <div className="mt-2 flex gap-2">
            <Button variant="destructive" className="h-11 flex-1" onClick={onStop}>Stop it</Button>
            <Button className="h-11 flex-1" onClick={() => setConfirming(false)}>Keep going</Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setConfirming(true)} className="-mb-2 h-9 text-[13px] text-muted-foreground underline underline-offset-2">
          Stop
        </button>
      )}
    </article>
  )
}
