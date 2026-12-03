// All date handling lives here. Days are plain keys like '2026-03-02', never raw Dates,
// so time zones and clock changes can't shift a tick onto the wrong day.

export const DAY_END_HOUR = 3 // a day ends at 3am
export const BACK_DAYS = 2 // you can tick up to 2 days back

const pad = (n) => String(n).padStart(2, '0')

// The day a moment belongs to, in the user's local time. Before 3am counts as the day before.
export function dayKey(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  if (now.getHours() < DAY_END_HOUR) d.setDate(d.getDate() - 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}

// Calendar maths on keys, done in UTC so clock changes don't matter.
const toUTC = (key) => {
  const [y, m, d] = key.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const fromUTC = (ms) => {
  const d = new Date(ms)
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}
const DAY_MS = 86_400_000

export function addDays(key, n) {
  return fromUTC(toUTC(key) + n * DAY_MS)
}

// Whole days from a to b (b - a).
export function diffDays(a, b) {
  return Math.round((toUTC(b) - toUTC(a)) / DAY_MS)
}

// 0 = Monday ... 6 = Sunday
export function weekday(key) {
  return (new Date(toUTC(key)).getUTCDay() + 6) % 7
}

export function isWeekday(key) {
  return weekday(key) < 5
}

// Every day from a to b, inclusive.
export function daysBetween(a, b) {
  const out = []
  for (let k = a; diffDays(k, b) >= 0; k = addDays(k, 1)) out.push(k)
  return out
}

// The days you can tick today: today and up to 2 days back, never ahead.
export function tickableDays(today) {
  return Array.from({ length: BACK_DAYS + 1 }, (_, i) => addDays(today, -i))
}

export function canTickDay(key, today) {
  const back = diffDays(key, today)
  return back >= 0 && back <= BACK_DAYS
}

// One-letter day label for the streak circles.
export function dayLetter(key) {
  return 'MTWTFSS'[weekday(key)]
}
