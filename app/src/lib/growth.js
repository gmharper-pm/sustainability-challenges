// Forest growth: how big each challenge's sapling or addition is, where it stands,
// and how green the ground is. Everything is worked out from ticks, so it never drifts.

import { savedKg } from './tracker'

export const TREE_KG = 22 // one mature tree's yearly CO2 uptake: plant below, tree from here
export const DAILY_WEIGHT = 1.5 // daily challenges weighted up (spec: Rules)
export const CAP_KG = 150 // ADR 0003: an addition tops out here, so a flight doesn't dwarf the forest

// Growth kg = CO2 saved so far × weighting. Using saved-so-far means the sapling grows a step
// each tick and is already its final size when the challenge ends: no jump at the end.
export function growthKg(ch) {
  return savedKg(ch) * (ch.frozen.kind === 'daily' ? DAILY_WEIGHT : 1)
}

// { type: 'plant' | 'tree', scale } — scale 0.3–1 for plants, 1–2 for trees (capped).
export function sizeFor(kg) {
  if (kg < TREE_KG) {
    return { type: 'plant', scale: round2(0.3 + 0.7 * Math.sqrt(Math.max(kg, 0) / TREE_KG)) }
  }
  const capped = Math.min(kg, CAP_KG)
  return { type: 'tree', scale: round2(1 + Math.sqrt((capped - TREE_KG) / (CAP_KG - TREE_KG))) }
}

export function growth(ch) {
  return sizeFor(growthKg(ch))
}

// Ground goes from barren (0) to green (1) as the total grows; half green at ~140 kg.
export function greenness(totalKg) {
  return round2(1 - Math.exp(-Math.max(totalKg, 0) / 200))
}

// Stable spot in the forest for each challenge, from its id: same place every visit and after restore.
export function position(id) {
  const h = hash(id)
  return { x: round2(0.06 + 0.88 * ((h % 1000) / 999)), depth: round2(((h >>> 10) % 1000) / 999) }
}

export function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function round2(n) {
  return Math.round(n * 100) / 100
}

// Lay out a whole forest so plants don't hide each other. Older challenges are placed first and
// keep their spot; each new one tries spots (from its id) until it finds room. Same result every time.
// sizes: { [id]: radius in 0..1 units of width }. Returns { [id]: { x, depth } }.
export function layout(ids, radius) {
  const placed = []
  const out = {}
  for (const id of ids) {
    const r = radius(id)
    let best = null
    for (let n = 0; n < 40; n++) {
      const p = n === 0 ? position(id) : position(`${id}:${n}`)
      const clash = placed.reduce((worst, q) => {
        const dx = (p.x - q.x) / (r + q.r)
        const dy = (p.depth - q.depth) / 0.35
        return Math.max(worst, 1 - Math.hypot(dx, dy))
      }, 0)
      if (!best || clash < best.clash) best = { ...p, clash }
      if (clash === 0) break
    }
    placed.push({ x: best.x, depth: best.depth, r })
    out[id] = { x: best.x, depth: best.depth }
  }
  return out
}
