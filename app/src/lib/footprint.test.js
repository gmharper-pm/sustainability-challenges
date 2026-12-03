import { describe, it, expect } from 'vitest'
import { QUESTIONS, BANDS, NOT_SURE, AREAS } from '../data/footprint'
import { PRESETS, getPreset } from '../data/presets'
import { startChallenge } from './tracker'
import {
  visibleQuestions, resolveAnswers, areaTonnes, totalTonnes, hotspots, orderAreas, bandFor, guessResult,
  alreadyDo, isOneOff, presetYearlyKg, challengeYearlyKg, lensPercent, sharePercent, heading, commitPicks,
  round1, latest,
} from './footprint'

const MON = '2026-03-02'

// Someone who answers "Not sure" to everything gets the Spain-average answers.
const notSureToAll = Object.fromEntries(QUESTIONS.map((q) => [q.id, NOT_SURE]))

const omnivore = {
  meat: 'once-a-day', dairy: 'some', 'car-km': '50-150', 'car-type': 'petrol-diesel',
  'flights-europe': '3-5', 'flights-long': 'none', heating: 'gas', 'home-size': 'medium', people: '2',
  clothes: 'monthly', tech: 'phone',
}

const start = (presetId, today = MON, challenges = [], opts = {}) => {
  const r = startChallenge(challenges, getPreset(presetId), today, opts)
  if (!r.ok) throw new Error(r.reason)
  return r.challenge
}

describe('footprint data', () => {
  it('has 11 questions with unique ids, and every "not sure" is one of its options', () => {
    expect(QUESTIONS).toHaveLength(11)
    expect(new Set(QUESTIONS.map((q) => q.id)).size).toBe(11)
    for (const q of QUESTIONS) {
      expect(q.options.map((o) => o.id)).toContain(q.notSure)
      expect(q.fact && q.source).toBeTruthy()
    }
  })
  it('bands cover every total with no gaps', () => {
    for (let i = 1; i < BANDS.length; i++) expect(BANDS[i].from).toBe(BANDS[i - 1].to)
  })
  it('every preset has an area; waste and money count as shopping, except food waste and takeaway', () => {
    for (const p of PRESETS) expect(AREAS).toContain(p.area)
    for (const p of PRESETS.filter((x) => x.category === 'waste' || x.category === 'money')) {
      const food = p.id === 'zero-food-waste-week' || p.id === 'cook-not-takeaway'
      expect(p.area).toBe(food ? 'food' : 'shopping')
    }
  })
  it('"Bike to padel" is now "Bike to your hobby, not car or taxi", same id', () => {
    expect(getPreset('bike-to-padel').name).toBe('Bike to your hobby, not car or taxi')
  })
})

describe('which questions are asked', () => {
  it('asks 11, or 10 with no car (no car type), or 10 for vegans (no dairy)', () => {
    expect(visibleQuestions({})).toHaveLength(11)
    expect(visibleQuestions({ 'car-km': 'none' }).map((q) => q.id)).not.toContain('car-type')
    expect(visibleQuestions({ 'car-km': 'none' })).toHaveLength(10)
    expect(visibleQuestions({ meat: 'vegan' }).map((q) => q.id)).not.toContain('dairy')
  })
  it('"Not sure" about the car still asks the car type', () => {
    expect(visibleQuestions({ 'car-km': NOT_SURE })).toHaveLength(11)
  })
})

describe('area tonnes', () => {
  it('"Not sure" counts as the Spain-average answer (dairy → Some)', () => {
    expect(resolveAnswers({ dairy: NOT_SURE }).dairy).toBe('some')
    expect(areaTonnes({ ...omnivore, dairy: NOT_SURE })).toEqual(areaTonnes(omnivore))
  })
  it('"Not sure" to everything: food 1.4, travel 1.35, home 0.79, shopping 0.32', () => {
    const a = areaTonnes(notSureToAll)
    expect(a.food).toBeCloseTo(1.4)
    expect(a.travel).toBeCloseTo(0.9 + 0.45)
    expect(a.home).toBeCloseTo(0.79)
    expect(a.shopping).toBeCloseTo(0.32)
    expect(round1(totalTonnes(a))).toBe(5.5) // + 1.6 everything else
  })
  it('home is divided by the people living there: a gas-heated medium flat shared by 2', () => {
    expect(areaTonnes({ heating: 'gas', 'home-size': 'medium', people: '2' }).home).toBeCloseTo((1260 + 320) / 2 / 1000)
    expect(areaTonnes({ heating: 'gas', 'home-size': 'medium', people: '1' }).home).toBeCloseTo(1.58)
  })
  it('home size scales the heating, not the base electricity', () => {
    expect(areaTonnes({ heating: 'heat-pump', 'home-size': 'big', people: '1' }).home).toBeCloseTo((280 * 1.4 + 320) / 1000)
  })
  it('car type scales the car km; electric is about a sixth', () => {
    expect(areaTonnes({ ...omnivore, 'car-type': 'electric', 'flights-europe': 'none' }).travel).toBeCloseTo(0.9 * 0.17)
    expect(areaTonnes({ ...omnivore, 'car-type': 'hybrid', 'flights-europe': 'none' }).travel).toBeCloseTo(0.9 * 0.75)
  })
  it('no car ignores a car type left over from an earlier answer', () => {
    const a = areaTonnes({ ...omnivore, 'car-km': 'none', 'car-type': 'electric' })
    expect(a.travel).toBeCloseTo(1.2) // flights only
  })
  it('vegans skip dairy, even if an answer was left over from going back', () => {
    expect(areaTonnes({ ...omnivore, meat: 'vegan', dairy: 'loads' }).food).toBeCloseTo(0.7)
    expect(areaTonnes({ ...omnivore, meat: 'most-meals', dairy: 'loads' }).food).toBeCloseTo(2.05)
  })
  it('rounds to 0.1 t: "Travel: 3.4 t a year"', () => {
    expect(round1(3.36)).toBe(3.4)
    expect(round1(2.05)).toBe(2.1)
  })
})

describe('biggest slice (hotspot)', () => {
  it('is your biggest area: travel 3.4, food 1.4 → travel', () => {
    expect(hotspots({ food: 1.4, travel: 3.4, home: 0.8, shopping: 0.3 })).toEqual(['travel'])
  })
  it('two areas within ~20% are both big: food 1.9, travel 2.1', () => {
    expect(hotspots({ food: 1.9, travel: 2.1, home: 0.8, shopping: 0.3 })).toEqual(['travel', 'food'])
  })
  it('never more than two', () => {
    expect(hotspots({ food: 1, travel: 1, home: 1, shopping: 1 })).toHaveLength(2)
  })
  it('biggest slices first, then the rest in the usual order', () => {
    expect(orderAreas(['travel'])).toEqual(['travel', 'food', 'home', 'shopping'])
  })
})

describe('bands and the guess', () => {
  it('names your band from the rounded total', () => {
    expect(bandFor(9.4).id).toBe('most-improved')
    expect(bandFor(6.3).id).toBe('carbon-novice')
    expect(bandFor(3.96).id).toBe('carbon-cub') // shown as 4.0 t
    expect(bandFor(3.9).id).toBe('eco-angel')
  })
  it('compares your guess', () => {
    expect(guessResult('carbon-cub', 'carbon-novice')).toBe('too-low')
    expect(guessResult('carbon-novice', 'carbon-cub')).toBe('too-high')
    expect(guessResult('carbon-cub', 'carbon-cub')).toBe('right')
  })
})

describe('challenges you already do', () => {
  it('vegetarian → no meat on weekdays, no beef, veggie for a week', () => {
    const a = { ...omnivore, meat: 'veggie' }
    for (const id of ['no-meat-weekdays', 'no-beef-2-months', 'veggie-week']) expect(alreadyDo(id, a)).toBe(true)
    expect(alreadyDo('no-cow-milk-coffee', a)).toBe(false)
  })
  it('vegan also → meat- and dairy-free shop, no cow\'s milk', () => {
    const a = { ...omnivore, meat: 'vegan' }
    expect(alreadyDo('meat-dairy-free-shop', a)).toBe(true)
    expect(alreadyDo('no-cow-milk-coffee', a)).toBe(true)
  })
  it('no car → weekend away by train; bike to your hobby stays (taxis count)', () => {
    const a = { ...omnivore, 'car-km': 'none' }
    expect(alreadyDo('weekend-train-not-car', a)).toBe(true)
    expect(alreadyDo('bike-to-padel', a)).toBe(false)
  })
  it('no flights at all → the 3 flight challenges; one long-haul flight is enough to keep them', () => {
    const none = { ...omnivore, 'flights-europe': 'none', 'flights-long': 'none' }
    for (const id of ['skip-one-flight', 'train-not-flight', 'airport-public-transport']) expect(alreadyDo(id, none)).toBe(true)
    expect(alreadyDo('skip-one-flight', { ...none, 'flights-long': '1' })).toBe(false)
  })
  it('"Not sure" never marks anything as already done', () => {
    for (const p of PRESETS) expect(alreadyDo(p.id, notSureToAll)).toBe(false)
  })
})

describe('yearly saving and the second lens', () => {
  it('daily on weekdays: 1.5 kg × 260 = 390 kg', () => {
    expect(presetYearlyKg(getPreset('no-meat-weekdays'))).toBe(390)
  })
  it('daily every day × 365, weekly × 52', () => {
    expect(presetYearlyKg(getPreset('no-cow-milk-coffee'))).toBe(73)
    expect(presetYearlyKg(getPreset('meat-dairy-free-shop'))).toBe(364)
  })
  it('one-offs count once: per-trip challenges, and Veggie for a week', () => {
    expect(isOneOff('skip-one-flight', { kind: 'trip' })).toBe(true)
    expect(presetYearlyKg(getPreset('skip-one-flight'))).toBe(150)
    expect(presetYearlyKg(getPreset('repair-dont-replace'))).toBe(72) // 3 × 24
    expect(presetYearlyKg(getPreset('veggie-week'))).toBe(21) // 7 × 3, not 1.1 t
  })
  it('per-km challenges use a 10 km trip before you choose, then your own distance', () => {
    expect(presetYearlyKg(getPreset('bike-to-padel'))).toBe(14.4) // 8 × 10 km × 0.18
    expect(challengeYearlyKg(start('bike-to-padel', MON, [], { tripKm: 20 }))).toBe(28.8)
  })
  it('the spec example: 390 kg against a food starting point of 1.9 t → 21%', () => {
    expect(sharePercent(390, 1.9)).toBe(21)
  })
  it('is capped at 100%, and is null when that area is 0', () => {
    expect(sharePercent(5000, 1.2)).toBe(100)
    expect(sharePercent(150, 0)).toBeNull()
  })
  it('uses your starting point, even after a retake', () => {
    const baseline = {
      start: { answers: { ...omnivore, meat: 'most-meals' }, date: MON }, // food 1.8
      now: { answers: { ...omnivore, meat: 'veggie' }, date: '2026-06-01' }, // food 1.0
    }
    expect(lensPercent(390, 'no-meat-weekdays', baseline)).toBe(22) // 390 / 1,800
  })
  it('shows nothing without the quiz', () => {
    expect(lensPercent(390, 'no-meat-weekdays', null)).toBeNull()
  })
})

describe('where you\'re heading', () => {
  const baseline = { start: { answers: omnivore, date: MON } } // food 1.4

  it('subtracts a year of each running challenge started since your answers', () => {
    const ch = start('no-meat-weekdays', MON) // 0.39 t a year
    const h = heading(baseline, [ch], MON)
    expect(h.areas.food).toBeCloseTo(1.4 - 0.39)
    expect(h.cut).toBe(0.4)
  })
  it('never counts a habit twice: after a retake, older challenges stop counting', () => {
    const meat = start('no-meat-weekdays', MON)
    const retaken = { ...baseline, now: { answers: { ...omnivore, meat: 'few-a-week' }, date: '2026-03-10' } }
    let h = heading(retaken, [meat], '2026-03-10')
    expect(h.areas.food).toBeCloseTo(1.2) // the new answer, no double cut
    expect(h.cut).toBe(0)
    expect(h.alreadyInAnswers).toBe(true)
    // A challenge started after the retake counts again.
    const milk = start('no-cow-milk-coffee', '2026-03-11', [meat])
    h = heading(retaken, [meat, milk], '2026-03-11')
    expect(h.areas.food).toBeCloseTo(1.2 - 0.073)
  })
  it('only counts running challenges, not finished or stopped ones', () => {
    const veg = start('veggie-week', MON) // 1 week
    expect(heading(baseline, [veg], '2026-03-20').cut).toBe(0)
  })
  it('each area stops at 0', () => {
    const vegan = { start: { answers: { ...omnivore, meat: 'vegan' }, date: MON } } // food 0.7
    const a = start('no-beef-2-months', MON)
    const b = start('meat-dairy-free-shop', MON, [a])
    expect(heading(vegan, [a, b], MON).areas.food).toBe(0)
  })
  it('the numbers shown always add up: now − cut = leave', () => {
    const picks = ['no-meat-weekdays', 'skip-one-flight', 'four-minute-showers']
    for (const meat of ['most-meals', 'few-a-week', 'fish']) {
      for (const people of ['1', '3']) {
        const b = { start: { answers: { ...omnivore, meat, people }, date: MON } }
        let list = []
        for (const id of picks) list = [...list, start(id, MON, list)]
        const h = heading(b, list, MON)
        expect(round1(h.now - h.cut)).toBe(h.leave)
      }
    }
  })
  it('uses your latest answers', () => {
    const b = { ...baseline, now: { answers: notSureToAll, date: '2026-03-10' } }
    expect(latest(b)).toBe(b.now)
    expect(heading(b, [], '2026-03-10').now).toBe(5.5)
  })
})

describe('commit step picks', () => {
  it('the 3 biggest yearly savings in your biggest slice', () => {
    const ids = commitPicks(omnivore, ['food'], [], MON).map((p) => p.preset.id)
    expect(ids).toEqual(['no-beef-2-months', 'no-meat-weekdays', 'meat-dairy-free-shop'])
  })
  it('leaves out what you already do and what\'s running', () => {
    const veg = { ...omnivore, meat: 'veggie' }
    const milk = start('no-cow-milk-coffee', MON)
    const ids = commitPicks(veg, ['food'], [milk], MON).map((p) => p.preset.id)
    expect(ids).toEqual(['meat-dairy-free-shop', 'zero-food-waste-week', 'cook-not-takeaway'])
  })
  it('with two biggest slices, picks across both', () => {
    const ids = commitPicks(omnivore, ['travel', 'home'], [], MON).map((p) => p.preset.id)
    expect(ids).toEqual(['four-minute-showers', 'cold-showers', 'skip-one-flight'])
  })
})
