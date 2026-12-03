import { describe, it, expect } from 'vitest'
import { getPreset } from '../data/presets'
import { COMPARISONS } from '../data/comparisons'
import { startChallenge, tick, stop } from './tracker'
import { growth, growthKg, sizeFor, greenness, position, layout, TREE_KG } from './growth'
import { pickComparison, candidates } from './picker'
import { parse, serialize, load, save, emptyState } from './storage'
import { addDays } from './days'

const MON = '2026-03-02'
const startWith = (id, ticks, opts = {}) => {
  let ch = startChallenge([], getPreset(id), MON, opts).challenge
  const step = getPreset(id).kind === 'weekly' ? 7 : 1
  for (let day = MON; ch.ticks.length < ticks; day = addDays(day, step)) {
    const r = tick(ch, day, day) // skips days that don't count (e.g. weekends)
    if (r.ok) ch = r.challenge
  }
  return ch
}

describe('forest growth', () => {
  it('a short challenge grows a plant, a long one a tree', () => {
    expect(growth(startWith('veggie-week', 7)).type).toBe('tree') // 21 × 1.5 = 31.5
    expect(growth(startWith('cold-showers', 7)).type).toBe('plant') // 4.2 × 1.5 = 6.3
    expect(growth(startWith('no-beef-2-months', 56)).type).toBe('tree')
  })
  it('daily challenges are weighted up 1.5x', () => {
    const daily = startWith('no-meat-weekdays', 2) // 3 kg saved
    expect(growthKg(daily)).toBe(4.5)
    const weekly = startWith('zero-food-waste-week', 1) // 2.5 kg saved
    expect(growthKg(weekly)).toBe(2.5)
  })
  it('grows a step each tick, so there is no jump at the end', () => {
    const sizes = [1, 2, 3].map((n) => growth(startWith('cold-showers', n)).scale)
    expect(sizes[1]).toBeGreaterThan(sizes[0])
    expect(sizes[2]).toBeGreaterThan(sizes[1])
  })
  it('fewer ticks, smaller addition; stopped keeps what it grew', () => {
    const half = stop(startWith('no-meat-weekdays', 10), addDays(MON, 14)).challenge
    const full = startWith('no-meat-weekdays', 20)
    expect(growthKg(half)).toBeLessThan(growthKg(full))
    expect(growthKg(half)).toBeGreaterThan(0)
  })
  it('plant below 22 kg, tree from 22 kg', () => {
    expect(sizeFor(TREE_KG - 0.1).type).toBe('plant')
    expect(sizeFor(TREE_KG).type).toBe('tree')
    expect(sizeFor(0).scale).toBe(0.3)
  })
  it('caps size (ADR 0003): a flight tree is no bigger than the largest tree', () => {
    expect(sizeFor(150).scale).toBe(2)
    expect(sizeFor(1850).scale).toBe(2)
  })
  it('ground greens up as the total grows', () => {
    expect(greenness(0)).toBe(0)
    expect(greenness(50)).toBeGreaterThan(greenness(10))
    expect(greenness(5000)).toBeLessThanOrEqual(1)
  })
  it('each challenge has a stable spot', () => {
    expect(position('abc')).toEqual(position('abc'))
    expect(position('abc')).not.toEqual(position('abd'))
  })
})

describe('comparison picker', () => {
  it('nothing for 0 kg', () => {
    expect(pickComparison(0, MON)).toBeNull()
  })
  it('same day and amount gives the same comparison', () => {
    expect(pickComparison(7.5, MON)).toEqual(pickComparison(7.5, MON))
  })
  it('rotates across days when several fit', () => {
    const ids = new Set(Array.from({ length: 14 }, (_, i) => pickComparison(30, addDays(MON, i)).id))
    expect(ids.size).toBeGreaterThan(1)
  })
  it('never claims more than was saved (count rounds down)', () => {
    for (let i = 0; i < 30; i++) {
      const kg = 0.1 + i * 3.7
      const pick = pickComparison(kg, addDays(MON, i))
      const c = COMPARISONS.find((x) => x.id === pick.id)
      expect(pick.n * c.kg).toBeLessThanOrEqual(kg + 1e-9)
    }
  })
  it('has something friendly for a single small tick and a big total', () => {
    expect(candidates(0.05).length).toBeGreaterThan(0)
    expect(candidates(500).length).toBeGreaterThan(0)
  })
  it('fills in the number', () => {
    const { text } = pickComparison(150, MON, [COMPARISONS.find((c) => c.id === 'beef-burger')])
    expect(text).toBe('21 beef burgers')
  })
})

describe('storage and backup', () => {
  const memory = () => {
    const m = new Map()
    return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }
  }
  it('saves and loads the same data', () => {
    const store = memory()
    const state = { ...emptyState(), challenges: [startWith('cold-showers', 3)] }
    save(state, store)
    expect(load(store)).toEqual(state)
  })
  it('starts empty when nothing is saved', () => {
    expect(load(memory())).toEqual(emptyState())
  })
  it('restore accepts its own backup', () => {
    const state = { ...emptyState(), challenges: [startWith('veggie-week', 2)] }
    expect(parse(serialize(state))).toEqual({ ok: true, state })
  })
  it('restore rejects bad files without wiping anything', () => {
    expect(parse('not json').ok).toBe(false)
    expect(parse('{"hello":1}').ok).toBe(false)
    expect(parse('{"version":1,"challenges":[{"id":1}]}').error).toBe('The backup file is damaged')
    expect(parse('{"version":99,"challenges":[]}').error).toMatch(/newer version/)
  })
})

describe('forest layout', () => {
  it('is the same every time, and adding one does not move the others', () => {
    const a = layout(['a', 'b', 'c'], () => 0.08)
    expect(layout(['a', 'b', 'c'], () => 0.08)).toEqual(a)
    const b = layout(['a', 'b', 'c', 'd'], () => 0.08)
    expect(b.a).toEqual(a.a)
    expect(b.c).toEqual(a.c)
  })
  it('spreads a dozen out so none sit on top of each other', () => {
    const ids = Array.from({ length: 12 }, (_, i) => `ch-${i}`)
    const pos = layout(ids, () => 0.06)
    for (let i = 0; i < ids.length; i++)
      for (let j = i + 1; j < ids.length; j++) {
        const p = pos[ids[i]], q = pos[ids[j]]
        expect(Math.hypot((p.x - q.x) / 0.12, (p.depth - q.depth) / 0.35)).toBeGreaterThan(0.5)
      }
  })
})
