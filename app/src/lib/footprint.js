// The footprint calculator: quiz answers → tonnes a year per area, biggest slice (hotspot), band,
// challenges you already do, and the second lens (what a challenge would cut from your footprint).
// Pure functions: no storage, no clock. Spec: docs/specs/2026-12-02.md.
//
// Answers are saved as { questionId: optionId }, with NOT_SURE for "Not sure".
// A baseline is { start: { answers, date }, now?: { answers, date } } (dates are day keys).
// Kg saved by challenges is never added to the footprint (ADR 0005).

import {
  AREAS, QUESTIONS, NOT_SURE, EVERYTHING_ELSE, HOME_BASE_ELECTRICITY_KG, BANDS, ALREADY_DO,
  ONE_OFF_PRESETS, DEFAULT_TRIP_KM,
} from '../data/footprint'
import { PRESETS, getPreset } from '../data/presets'
import { freezePreset, running } from './tracker'

export const BOTH_BIG = 0.8 // two areas within ~20% of each other are both the biggest slice

export function round1(n) {
  return Math.round(n * 10) / 10
}

// ---------- Questions ----------

// The questions to ask, given the answers so far (vegans skip dairy, no car skips car type).
export function visibleQuestions(answers = {}) {
  return QUESTIONS.filter((q) => !q.skipIf?.(answers))
}

// Every visible question's option id, with "Not sure" and missing answers as the Spain-average one.
export function resolveAnswers(answers = {}) {
  const out = {}
  // Work through in order so skipIf sees the resolved earlier answers.
  for (const q of QUESTIONS) {
    if (q.skipIf?.(out)) continue
    const given = answers[q.id]
    out[q.id] = given && given !== NOT_SURE && q.options.some((o) => o.id === given) ? given : q.notSure
  }
  return out
}

function figure(resolved, questionId) {
  const q = QUESTIONS.find((x) => x.id === questionId)
  const id = resolved[questionId]
  return id === undefined ? undefined : q.options.find((o) => o.id === id).t
}

// ---------- Footprint ----------

// Tonnes a year per area, unrounded. Home is the whole home's figure divided by the people in it.
export function areaTonnes(answers) {
  const r = resolveAnswers(answers)
  const f = (id) => figure(r, id)
  const food = f('meat') + (f('dairy') ?? 0)
  const travel = f('car-km') * (f('car-type') ?? 1) + f('flights-europe') + f('flights-long')
  const home = (f('heating') * f('home-size') + HOME_BASE_ELECTRICITY_KG) / f('people') / 1000
  const shopping = f('clothes') + f('tech')
  return { food, travel, home, shopping }
}

// Your four areas plus the fixed "everything else", unrounded.
export function totalTonnes(areas) {
  return AREAS.reduce((sum, k) => sum + areas[k], 0) + EVERYTHING_ELSE
}

// The biggest area, or the two biggest if they're within ~20% of each other. Biggest first.
export function hotspots(areas) {
  const [first, second] = [...AREAS].sort((a, b) => areas[b] - areas[a])
  if (!(areas[first] > 0)) return []
  return areas[second] >= BOTH_BIG * areas[first] ? [first, second] : [first]
}

// Biggest slices first, then the rest in the usual order.
export function orderAreas(hot) {
  return [...hot, ...AREAS.filter((k) => !hot.includes(k))]
}

// The band for a total, judged on the rounded total so the name always matches the number shown.
export function bandFor(total) {
  const t = round1(total)
  return BANDS.find((b) => t >= b.from && t < b.to)
}

// How your guess compares: 'right', 'too-high' (you're better than you thought) or 'too-low'.
export function guessResult(guessId, actualId) {
  const g = BANDS.findIndex((b) => b.id === guessId)
  const a = BANDS.findIndex((b) => b.id === actualId)
  if (g === a) return 'right'
  return g > a ? 'too-high' : 'too-low'
}

// ---------- Baseline ----------

// Your latest answers: "now" if you've retaken the quiz, otherwise the starting point.
export function latest(baseline) {
  return baseline?.now ?? baseline?.start ?? null
}

// ---------- Challenges ----------

export function areaOf(presetId) {
  return getPreset(presetId)?.area ?? null
}

// Challenges you clearly already do, from your latest answers.
export function alreadyDo(presetId, answers) {
  if (!answers) return false
  const r = resolveAnswers(answers)
  return ALREADY_DO.some((rule) => rule.when(r) && rule.presets.includes(presetId))
}

// Per-trip challenges (and Veggie for a week) count once, not scaled up to a year.
export function isOneOff(presetId, frozen) {
  return frozen.kind === 'trip' || ONE_OFF_PRESETS.includes(presetId)
}

// Kg a challenge saves in a year at its pace, or for a one-off, the whole challenge once.
export function yearlyKg(presetId, frozen) {
  const { kind, days, lengthDays, target, co2PerTick } = frozen
  const weeks = Math.ceil(lengthDays / 7)
  let ticks
  if (isOneOff(presetId, frozen)) {
    if (kind === 'trip') ticks = target
    else if (kind === 'weekly') ticks = weeks
    else ticks = days === 'weekdays' ? weeks * 5 : lengthDays
  } else if (kind === 'weekly') ticks = 52
  else ticks = days === 'weekdays' ? 260 : 365
  return Math.round(ticks * co2PerTick * 100) / 100
}

// For a preset not yet started (per-km ones at a 10 km trip).
export function presetYearlyKg(preset) {
  return yearlyKg(preset.id, freezePreset(preset, DEFAULT_TRIP_KM))
}

// For a started challenge, from what was frozen at Start (its own trip distance).
export function challengeYearlyKg(ch) {
  return yearlyKg(ch.presetId, ch.frozen)
}

// The second lens: a year's saving as a % of your starting point for that area, capped at 100%.
// Null without a baseline, or if that area of your footprint is 0 (nothing to cut a share of).
export function lensPercent(kg, presetId, baseline) {
  const area = areaOf(presetId)
  if (!baseline?.start || !area) return null
  return sharePercent(kg, areaTonnes(baseline.start.answers)[area])
}

// Kg as a % of tonnes, rounded, capped at 100%. Null if there's nothing to take a share of.
export function sharePercent(kg, tonnes) {
  if (!(tonnes > 0)) return null
  return Math.min(100, Math.round((kg / (tonnes * 1000)) * 100))
}

// ---------- Where you're heading ----------

// Your latest footprint minus what running challenges would save in a year. Only challenges
// started on or after your latest answers count: older ones are already in your answers.
// Each area stops at 0. Rounded so the three numbers always add up: now − cut = leave.
export function heading(baseline, challenges, today) {
  const L = latest(baseline)
  if (!L) return null
  const nowAreas = areaTonnes(L.answers)
  const live = running(challenges, today)
  const counted = live.filter((c) => c.startKey >= L.date && areaOf(c.presetId))
  const areas = {}
  for (const k of AREAS) {
    const cutT = counted.filter((c) => areaOf(c.presetId) === k).reduce((s, c) => s + challengeYearlyKg(c) / 1000, 0)
    areas[k] = Math.max(0, nowAreas[k] - cutT)
  }
  const now = round1(totalTonnes(nowAreas))
  const cut = round1(totalTonnes(nowAreas) - totalTonnes(areas))
  return {
    areas,
    now,
    cut,
    leave: round1(now - cut),
    countedIds: counted.map((c) => c.id),
    alreadyInAnswers: live.some((c) => c.startKey < L.date),
  }
}

// ---------- Commit step ----------

// The 3 challenges that save most in your biggest slice(s), leaving out ones you already do or
// have running.
export function commitPicks(answers, hot, challenges, today, presets = PRESETS) {
  const runningIds = running(challenges, today).map((c) => c.presetId)
  return presets
    .filter((p) => hot.includes(p.area) && !alreadyDo(p.id, answers) && !runningIds.includes(p.id))
    .map((p) => ({ preset: p, kg: presetYearlyKg(p) }))
    .sort((a, b) => b.kg - a.kg)
    .slice(0, 3)
}
