// Comparison picker: turns kg CO2 into an everyday equivalent ("like 3 beef burgers").
// When several fit, it rotates by day, so the same total can show a different one tomorrow
// but doesn't flicker between renders.

import { COMPARISONS } from '../data/comparisons'
import { hash } from './growth'

const MIN_N = 1
const MAX_N = 12

// Friendly count: always rounded down, so a comparison never claims more than was saved.
function count(kg, unitKg) {
  return Math.max(1, Math.floor(kg / unitKg))
}

export function candidates(kg, list = COMPARISONS) {
  return list.filter((c) => {
    const n = kg / c.kg
    return n >= MIN_N && n <= MAX_N
  })
}

// Returns { id, n, text }, or null for 0 kg or less than the smallest comparison.
export function pickComparison(kg, dayKey, list = COMPARISONS) {
  if (!(kg > 0)) return null
  let pool = candidates(kg, list)
  if (pool.length === 0) {
    // Nothing friendly (a huge total): use the biggest comparison that fits at least once.
    const fits = list.filter((c) => c.kg <= kg)
    if (fits.length === 0) return null
    pool = [fits.reduce((best, c) => (c.kg > best.kg ? c : best))]
  }
  const c = pool[hash(`${dayKey}:${Math.round(kg * 10)}`) % pool.length]
  const n = count(kg, c.kg)
  return { id: c.id, n, text: n === 1 ? c.one : c.many.replace('{n}', n.toLocaleString('en')) }
}
