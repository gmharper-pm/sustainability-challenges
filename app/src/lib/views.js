// What the tick controls on Today show, worked out from a challenge and today's date.

import { BACK_DAYS, addDays, canTickDay, dayLetter, diffDays, isWeekday } from './days'
import { endKey, endedKey, savedKg, status, tickProblem, ticksTotal, weekCount, weekIndex } from './tracker'

// Daily: 7 circles from 2 days back to 4 days ahead, so every tickable day is always on screen
// (a Mon–Sun row would hide Saturday and Sunday on a Monday).
// state: 'done' | 'today' | 'open' (tickable, not done) | 'missed' | 'future' | 'none' (not part of it)
export function dailyWeek(ch, today) {
  const first = addDays(today, -BACK_DAYS)
  return Array.from({ length: 7 }, (_, i) => {
    const key = addDays(first, i)
    const inRange = diffDays(ch.startKey, key) >= 0 && diffDays(key, endKey(ch)) >= 0
    const applies = inRange && (ch.frozen.days !== 'weekdays' || isWeekday(key))
    const done = ch.ticks.includes(key)
    const tickable = applies && canTickDay(key, today)
    let state = 'none'
    if (applies) {
      if (done) state = 'done'
      else if (key === today) state = 'today'
      else if (tickable) state = 'open'
      else if (diffDays(key, today) < 0) state = 'future'
      else state = 'missed'
    }
    return { key, letter: dayLetter(key), state, tickable, isToday: key === today }
  })
}

// Weekly: one circle per week. The day a tap records is the latest tickable day in that week.
export function weeklyCircles(ch, today) {
  const current = weekIndex(ch, today)
  return Array.from({ length: weekCount(ch) }, (_, i) => {
    const doneKey = ch.ticks.find((t) => weekIndex(ch, t) === i) ?? null
    let tickKey = null
    for (let back = 0; back <= 2 && !tickKey; back++) {
      const k = addDays(today, -back)
      if (weekIndex(ch, k) === i && !tickProblem(ch, k, today)) tickKey = k
    }
    const undoable = doneKey !== null && canTickDay(doneKey, today)
    let state = 'future'
    if (doneKey) state = 'done'
    else if (tickKey) state = i === current ? 'today' : 'open'
    else if (i < current) state = 'missed'
    return { index: i, label: `W${i + 1}`, state, tickKey, doneKey, tickable: !!tickKey || undoable }
  })
}

// Per-trip: which days a "+1 trip" can go on (today first), and the trip that can be undone.
export function tripOptions(ch, today) {
  const addable = [0, 1, 2].map((b) => addDays(today, -b)).filter((k) => !tickProblem(ch, k, today))
  const undoKey = [...ch.ticks].sort().reverse().find((k) => canTickDay(k, today)) ?? null
  return { addable, undoKey, count: ch.ticks.length, target: ch.frozen.target }
}

// "6 of 28 days", "2 of 6 weeks", "3 of 8 trips"
export function progressText(ch) {
  const unit = { daily: ch.frozen.days === 'weekdays' ? 'weekdays' : 'days', weekly: 'weeks', trip: 'trips' }[ch.frozen.kind]
  return `${ch.ticks.length} of ${ticksTotal(ch)} ${unit}`
}

export function dayName(key, today) {
  const back = diffDays(key, today)
  if (back === 0) return 'today'
  if (back === 1) return 'yesterday'
  return `${back} days ago`
}

// ---------- Forest details ----------

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

// '2026-03-02' -> '2 Mar'
export function shortDate(key) {
  const [, m, d] = key.split('-').map(Number)
  return `${d} ${MONTHS[m - 1]}`
}

function daysText(n) {
  if (n % 7 === 0) return n === 7 ? '1 week' : `${n / 7} weeks`
  return n === 1 ? '1 day' : `${n} days`
}

// What a tapped plant or tree says about its challenge.
export function plantDetails(ch, today) {
  const s = status(ch, today)
  const ended = endedKey(ch, today)
  const ran = ended ? diffDays(ch.startKey, ended) + 1 : null
  let duration
  if (s === 'running') duration = `Started ${shortDate(ch.startKey)}, runs ${daysText(ch.frozen.lengthDays)}`
  else if (s === 'stopped') duration = `${shortDate(ch.startKey)} – ${shortDate(ended)}: stopped after ${daysText(ran)} of ${daysText(ch.frozen.lengthDays)}`
  else duration = `${shortDate(ch.startKey)} – ${shortDate(ended)} (${daysText(ran)})`
  return {
    name: ch.frozen.name,
    status: s,
    statusText: { running: 'Growing', finished: 'Finished', stopped: 'Stopped' }[s],
    progress: progressText(ch),
    savedKg: savedKg(ch),
    duration,
    rough: ch.frozen.rough,
  }
}
