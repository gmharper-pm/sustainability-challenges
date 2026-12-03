// The challenge tracker: starting, ticking, stopping, and everything worked out from ticks.
// Pure functions: they take state and return new state, never touching storage or the clock.
//
// What we store per challenge (events, not totals):
//   { id, presetId, startKey, tripKm?, stoppedKey?, ticks: [dayKey...], frozen: {...} }
// `frozen` copies the preset's figures at Start, so editing a preset later never changes history.

import { addDays, canTickDay, daysBetween, diffDays, isWeekday, BACK_DAYS } from './days'

export const MAX_RUNNING = 3

// ---------- Starting ----------

export function freezePreset(preset, tripKm) {
  const co2PerTick = typeof preset.perKm === 'number' ? round2(preset.perKm * tripKm) : preset.co2PerTick
  return {
    name: preset.name,
    category: preset.category,
    kind: preset.kind,
    lengthDays: preset.weeks * 7,
    days: preset.days ?? 'all',
    target: preset.target ?? null,
    co2PerTick,
    rough: !!preset.rough,
    icon: preset.icon,
    source: preset.source,
  }
}

export function canStart(challenges, today) {
  return running(challenges, today).length < MAX_RUNNING
}

// Returns { ok: true, challenge } or { ok: false, reason }.
export function startChallenge(challenges, preset, today, { id, tripKm } = {}) {
  // One run of a preset at a time: two copies would count the same saving twice.
  if (running(challenges, today).some((c) => c.presetId === preset.id)) return { ok: false, reason: 'Already running' }
  if (!canStart(challenges, today)) return { ok: false, reason: 'Finish or stop one first' }
  if (typeof preset.perKm === 'number' && !(tripKm > 0)) return { ok: false, reason: 'Choose a trip distance' }
  const challenge = {
    id: id ?? `${preset.id}-${today}-${challenges.length + 1}`,
    presetId: preset.id,
    startKey: today,
    ...(typeof preset.perKm === 'number' ? { tripKm } : {}),
    ticks: [],
    frozen: freezePreset(preset, tripKm),
  }
  return { ok: true, challenge }
}

// ---------- Dates and slots ----------

export function endKey(ch) {
  return addDays(ch.startKey, ch.frozen.lengthDays - 1)
}

// Daily: the days the challenge applies to (weekdays-only skips weekends).
export function dailySlots(ch) {
  const all = daysBetween(ch.startKey, endKey(ch))
  return ch.frozen.days === 'weekdays' ? all.filter(isWeekday) : all
}

// Weekly: week number (0-based) counted from the start day.
export function weekIndex(ch, key) {
  return Math.floor(diffDays(ch.startKey, key) / 7)
}

export function weekCount(ch) {
  return Math.ceil(ch.frozen.lengthDays / 7)
}

// How many ticks a full run has.
export function ticksTotal(ch) {
  const { kind, target } = ch.frozen
  if (kind === 'daily') return dailySlots(ch).length
  if (kind === 'weekly') return weekCount(ch)
  return target
}

// ---------- Status ----------

// 'running' | 'finished' | 'stopped'
// A challenge stays running for 2 days after its last day so late ticks can still be added.
export function status(ch, today) {
  if (ch.stoppedKey) return 'stopped'
  if (ch.frozen.kind === 'trip' && ch.ticks.length >= ch.frozen.target) return 'finished'
  if (diffDays(endKey(ch), today) > BACK_DAYS) return 'finished'
  return 'running'
}

export function running(challenges, today) {
  return challenges.filter((c) => status(c, today) === 'running')
}

export function done(challenges, today) {
  return challenges.filter((c) => status(c, today) !== 'running')
}

// The day it ended: stop day, last trip, or end date.
export function endedKey(ch, today) {
  const s = status(ch, today)
  if (s === 'stopped') return ch.stoppedKey
  if (s === 'finished' && ch.frozen.kind === 'trip' && ch.ticks.length >= ch.frozen.target) {
    return [...ch.ticks].sort().at(-1)
  }
  return s === 'finished' ? endKey(ch) : null
}

// ---------- Ticking ----------

// Why a day can't be ticked, or null if it can.
export function tickProblem(ch, key, today) {
  if (status(ch, today) !== 'running') return 'This challenge has ended'
  if (!canTickDay(key, today)) return 'You can tick up to 2 days back, never ahead'
  if (diffDays(ch.startKey, key) < 0 || diffDays(key, endKey(ch)) < 0) return 'Outside this challenge'
  const { kind, target, days } = ch.frozen
  if (kind === 'daily') {
    if (days === 'weekdays' && !isWeekday(key)) return 'Weekdays only'
    if (ch.ticks.includes(key)) return 'Already ticked'
  }
  if (kind === 'weekly') {
    const w = weekIndex(ch, key)
    if (ch.ticks.some((t) => weekIndex(ch, t) === w)) return 'Already ticked this week'
  }
  if (kind === 'trip') {
    if (ch.ticks.includes(key)) return 'One trip a day counts'
    if (ch.ticks.length >= target) return 'Target reached'
  }
  return null
}

// Returns { ok: true, challenge } or { ok: false, reason }. Tapping twice on a trip day counts once.
export function tick(ch, key, today) {
  const reason = tickProblem(ch, key, today)
  if (reason) return { ok: false, reason }
  return { ok: true, challenge: { ...ch, ticks: [...ch.ticks, key].sort() } }
}

// Undo a tick, only inside the same 2-day window.
export function untick(ch, key, today) {
  if (status(ch, today) !== 'running' || !canTickDay(key, today) || !ch.ticks.includes(key)) {
    return { ok: false, reason: "Can't undo this tick" }
  }
  return { ok: true, challenge: { ...ch, ticks: ch.ticks.filter((t) => t !== key) } }
}

// Stop ends it early; it keeps what it grew. You saw it end, so it gets no "finished" card.
export function stop(ch, today) {
  if (status(ch, today) !== 'running') return { ok: false, reason: 'Already ended' }
  return { ok: true, challenge: { ...ch, stoppedKey: today, seenEnd: true } }
}

// ---------- Finishing ----------

// Finished challenges you haven't been shown yet (they finish by time while the app is closed,
// or on the last trip). Today shows them once with a leaf burst.
export function unseenEndings(challenges, today) {
  return challenges.filter((c) => !c.seenEnd && status(c, today) === 'finished')
}

export function markSeen(ch) {
  return { ok: true, challenge: { ...ch, seenEnd: true } }
}

// ---------- Restarting ----------

// For the Start screen: is this preset running now, and how many runs of it have ended.
export function presetHistory(challenges, presetId, today) {
  const mine = challenges.filter((c) => c.presetId === presetId)
  return {
    running: mine.some((c) => status(c, today) === 'running'),
    doneCount: mine.filter((c) => status(c, today) !== 'running').length,
  }
}

// ---------- Totals ----------

export function savedKg(ch) {
  return round2(ch.ticks.length * ch.frozen.co2PerTick)
}

export function totalSavedKg(challenges) {
  return round2(challenges.reduce((sum, c) => sum + savedKg(c), 0))
}

export function fullEstimateKg(ch) {
  return round2(ticksTotal(ch) * ch.frozen.co2PerTick)
}

// Nudge: 3 running and none of them daily.
export function needsDailyNudge(challenges, today) {
  const r = running(challenges, today)
  return r.length === MAX_RUNNING && !r.some((c) => c.frozen.kind === 'daily')
}

function round2(n) {
  return Math.round(n * 100) / 100
}
