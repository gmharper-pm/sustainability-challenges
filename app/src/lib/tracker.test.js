import { describe, it, expect } from 'vitest'
import { getPreset, PRESETS, CATEGORIES } from '../data/presets'
import {
  startChallenge, tick, untick, stop, status, endKey, ticksTotal, savedKg, totalSavedKg,
  running, canStart, needsDailyNudge, dailySlots, fullEstimateKg, endedKey,
  unseenEndings, markSeen, presetHistory,
} from './tracker'
import { addDays } from './days'

const MON = '2026-03-02' // a Monday

const start = (presetId, today = MON, opts = {}) => {
  const r = startChallenge([], getPreset(presetId), today, opts)
  if (!r.ok) throw new Error(r.reason)
  return r.challenge
}
const tickOk = (ch, key, today) => {
  const r = tick(ch, key, today)
  if (!r.ok) throw new Error(r.reason)
  return r.challenge
}

describe('presets', () => {
  it('has 30 presets, 5 per category, unique ids', () => {
    expect(PRESETS).toHaveLength(30)
    for (const c of CATEGORIES) expect(PRESETS.filter((p) => p.category === c.id)).toHaveLength(5)
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(30)
  })
  it('every trip preset has a target, every preset a saving', () => {
    for (const p of PRESETS) {
      if (p.kind === 'trip') expect(p.target).toBeGreaterThan(0)
      expect(p.co2PerTick ?? p.perKm).toBeGreaterThan(0)
    }
  })
})

describe('starting', () => {
  it('starts the day you tap Start and runs its set length', () => {
    const ch = start('veggie-week') // 1 week
    expect(ch.startKey).toBe(MON)
    expect(endKey(ch)).toBe('2026-03-08')
  })
  it('freezes the preset figures', () => {
    const ch = start('no-meat-weekdays')
    expect(ch.frozen.co2PerTick).toBe(1.5)
    expect(ch.frozen.kind).toBe('daily')
  })
  it('per-km trips need a distance, and each tick counts it', () => {
    expect(startChallenge([], getPreset('bike-to-padel'), MON).ok).toBe(false)
    const ch = start('bike-to-padel', MON, { tripKm: 10 })
    expect(ch.frozen.co2PerTick).toBe(1.8) // 10 km × 0.18
  })
  it('flight presets need no distance', () => {
    expect(start('train-not-flight').frozen.co2PerTick).toBe(115)
  })
  it('allows up to 3 running; the 4th is refused with "Finish or stop one first"', () => {
    const list = [start('veggie-week'), start('cold-showers'), start('keep-cup')]
    expect(canStart(list, MON)).toBe(false)
    const r = startChallenge(list, getPreset('eco-wash'), MON)
    expect(r).toEqual({ ok: false, reason: 'Finish or stop one first' })
  })
  it('can restart a challenge done before (each run is separate)', () => {
    const a = start('veggie-week', MON, { id: 'a' })
    const later = addDays(MON, 10) // the first week has finished
    const b = startChallenge([a], getPreset('veggie-week'), later, { id: 'b' })
    expect(b.ok).toBe(true)
  })
})

describe('daily ticks', () => {
  it('one tick per day', () => {
    let ch = start('cold-showers')
    ch = tickOk(ch, MON, MON)
    expect(tick(ch, MON, MON).ok).toBe(false)
  })
  it('weekdays-only challenges skip weekends', () => {
    const ch = start('no-meat-weekdays') // 4 weeks from a Monday
    expect(dailySlots(ch)).toHaveLength(20)
    expect(ticksTotal(ch)).toBe(20)
    const sat = '2026-03-07'
    expect(tick(ch, sat, sat)).toEqual({ ok: false, reason: 'Weekdays only' })
  })
  it('up to 2 days back, never ahead', () => {
    const ch = start('cold-showers')
    const thu = '2026-03-05'
    expect(tick(ch, '2026-03-03', thu).ok).toBe(true)
    expect(tick(ch, '2026-03-02', thu).ok).toBe(false)
    expect(tick(ch, '2026-03-06', thu).ok).toBe(false)
  })
  it('not before the start day', () => {
    const ch = start('cold-showers', '2026-03-04')
    expect(tick(ch, '2026-03-03', '2026-03-04').reason).toBe('Outside this challenge')
  })
  it('a mis-tap can be undone inside the window, and the CO2 counts back down', () => {
    let ch = tickOk(start('cold-showers'), '2026-03-04', '2026-03-05') // Wed, ticked on Thu
    expect(savedKg(ch)).toBe(0.6)
    ch = untick(ch, '2026-03-04', '2026-03-05').challenge
    expect(ch.ticks).toEqual([])
    expect(savedKg(ch)).toBe(0)
  })
  it('a tick older than 2 days can no longer be undone', () => {
    const ch = tickOk(start('cold-showers'), '2026-03-04', '2026-03-04') // Wed
    expect(untick(ch, '2026-03-04', '2026-03-07').ok).toBe(false) // Sat
  })
  it("can't undo a day that wasn't ticked, or after the challenge ended", () => {
    const ch = start('cold-showers')
    expect(untick(ch, MON, MON).ok).toBe(false)
    const stopped = stop(tickOk(ch, MON, MON), MON).challenge
    expect(untick(stopped, MON, MON).ok).toBe(false)
  })
  it('undoing a trip frees that day for a new tick', () => {
    let ch = tickOk(start('bike-to-padel', MON, { tripKm: 10 }), MON, MON)
    ch = untick(ch, MON, MON).challenge
    expect(tick(ch, MON, MON).ok).toBe(true)
  })
})

describe('weekly ticks', () => {
  it('one per week, any day that week', () => {
    let ch = start('meat-dairy-free-shop') // 6 weeks
    expect(ticksTotal(ch)).toBe(6)
    ch = tickOk(ch, '2026-03-03', '2026-03-03') // Tuesday, week 1
    expect(tick(ch, '2026-03-07', '2026-03-07').reason).toBe('Already ticked this week')
    ch = tickOk(ch, '2026-03-10', '2026-03-10') // week 2
    expect(ch.ticks).toHaveLength(2)
  })
})

describe('per-trip ticks', () => {
  it('"+1 trip" twice on the same day counts once', () => {
    let ch = start('bike-to-padel', MON, { tripKm: 10 })
    ch = tickOk(ch, MON, MON)
    expect(tick(ch, MON, MON).reason).toBe('One trip a day counts')
    expect(savedKg(ch)).toBe(1.8)
  })
  it('finishes when the target is reached', () => {
    let ch = start('train-not-flight') // target 1
    ch = tickOk(ch, '2026-03-10', '2026-03-10')
    expect(status(ch, '2026-03-10')).toBe('finished')
    expect(endedKey(ch, '2026-03-10')).toBe('2026-03-10')
  })
})

describe('ending', () => {
  it('stays running 2 days after the last day for late ticks, then finishes', () => {
    let ch = start('veggie-week') // ends Sun 8 March
    expect(status(ch, '2026-03-10')).toBe('running')
    ch = tickOk(ch, '2026-03-08', '2026-03-10') // late tick for the last day
    expect(status(ch, '2026-03-11')).toBe('finished')
  })
  it('stop ends early and keeps what it grew', () => {
    let ch = start('cold-showers')
    for (let i = 0; i < 10; i++) ch = tickOk(ch, addDays(MON, i), addDays(MON, i))
    const today = addDays(MON, 10)
    ch = stop(ch, today).challenge
    expect(status(ch, today)).toBe('stopped')
    expect(savedKg(ch)).toBe(6)
    expect(tick(ch, today, today).ok).toBe(false)
  })
  it('finished and stopped challenges leave the running list', () => {
    const a = stop(start('cold-showers', MON, { id: 'a' }), MON).challenge
    const b = start('keep-cup', MON, { id: 'b' })
    expect(running([a, b], MON).map((c) => c.id)).toEqual(['b'])
    expect(canStart([a, b], MON)).toBe(true)
  })
})

describe('totals and nudge', () => {
  it('adds up CO2 across challenges', () => {
    const a = tickOk(start('no-meat-weekdays', MON, { id: 'a' }), MON, MON) // 1.5
    const b = tickOk(start('cold-showers', MON, { id: 'b' }), MON, MON) // 0.6
    expect(totalSavedKg([a, b])).toBe(2.1)
  })
  it('full estimate = ticks × per tick', () => {
    expect(fullEstimateKg(start('no-meat-weekdays'))).toBe(30)
  })
  it('nudges when 3 are running and none is daily', () => {
    const trips = [start('train-not-flight', MON, { id: 'a' }), start('repair-dont-replace', MON, { id: 'b' }), start('eco-wash', MON, { id: 'c' })]
    expect(needsDailyNudge(trips, MON)).toBe(true)
    trips[2] = start('cold-showers', MON, { id: 'c' })
    expect(needsDailyNudge(trips, MON)).toBe(false)
  })
})

describe('finishing and restarting', () => {
  it('a finished challenge shows once, then not after it is seen', () => {
    let ch = start('veggie-week', MON, { id: 'v' })
    const later = addDays(MON, 10)
    expect(unseenEndings([ch], MON)).toHaveLength(0) // still running
    expect(unseenEndings([ch], later)).toHaveLength(1)
    ch = markSeen(ch).challenge
    expect(unseenEndings([ch], later)).toHaveLength(0)
  })
  it('a stopped challenge gets no finished card', () => {
    const ch = stop(start('cold-showers', MON), MON).challenge
    expect(unseenEndings([ch], addDays(MON, 60))).toHaveLength(0)
  })
  it('counts past runs of a preset and whether it is running', () => {
    const a = stop(start('cold-showers', MON, { id: 'a' }), MON).challenge
    const b = start('cold-showers', MON, { id: 'b' })
    expect(presetHistory([a, b], 'cold-showers', MON)).toEqual({ running: true, doneCount: 1 })
    expect(presetHistory([a], 'veggie-week', MON)).toEqual({ running: false, doneCount: 0 })
  })
  it("a preset that is running can't be started again until it ends", () => {
    const a = start('cold-showers', MON, { id: 'a' })
    expect(startChallenge([a], getPreset('cold-showers'), MON)).toEqual({ ok: false, reason: 'Already running' })
    const stopped = stop(a, MON).challenge
    expect(startChallenge([stopped], getPreset('cold-showers'), MON).ok).toBe(true)
  })
  it('restarting a done preset adds a second, separate run', () => {
    const a = stop(start('cold-showers', MON, { id: 'a' }), MON).challenge
    const r = startChallenge([a], getPreset('cold-showers'), MON, { id: 'b' })
    expect(r.ok).toBe(true)
    expect(r.challenge.ticks).toEqual([])
  })
})
