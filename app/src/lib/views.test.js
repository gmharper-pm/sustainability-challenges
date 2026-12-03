import { describe, it, expect } from 'vitest'
import { getPreset } from '../data/presets'
import { startChallenge, tick } from './tracker'
import { dailyWeek, weeklyCircles, tripOptions, progressText, dayName, plantDetails } from './views'

const start = (id, startKey, opts = {}) => startChallenge([], getPreset(id), startKey, opts).challenge
const t = (ch, key, today) => tick(ch, key, today).challenge

describe('daily week circles', () => {
  it('shows 2 days back to 4 ahead: back days open, today pink, later future', () => {
    const ch = start('cold-showers', '2026-03-02') // Mon
    const week = dailyWeek(ch, '2026-03-05') // Thu
    expect(week.map((d) => d.letter).join('')).toBe('TWTFSSM')
    expect(week.map((d) => d.state)).toEqual(['open', 'open', 'today', 'future', 'future', 'future', 'future'])
    expect(week.filter((d) => d.tickable).map((d) => d.key)).toEqual(['2026-03-03', '2026-03-04', '2026-03-05'])
  })
  it('on a Monday, Saturday and Sunday are still there to tick', () => {
    const ch = start('cold-showers', '2026-03-02')
    const week = dailyWeek(ch, '2026-03-09') // next Monday
    expect(week.slice(0, 3).map((d) => d.letter).join('')).toBe('SSM')
    expect(week.slice(0, 3).every((d) => d.tickable)).toBe(true)
  })
  it('done days are green; weekends are not part of a weekdays challenge', () => {
    let ch = start('no-meat-weekdays', '2026-03-02')
    ch = t(ch, '2026-03-06', '2026-03-07') // Fri, ticked Sat
    const week = dailyWeek(ch, '2026-03-07') // Thu..Wed around Sat
    expect(week[1].state).toBe('done') // Fri
    expect(week[2].state).toBe('none') // Sat
    expect(week[3].state).toBe('none') // Sun
  })
  it('days before the start are not part of it', () => {
    const week = dailyWeek(start('cold-showers', '2026-03-04'), '2026-03-04')
    expect(week[0].state).toBe('none')
    expect(week[1].state).toBe('none')
    expect(week[2].state).toBe('today')
  })
})

describe('weekly circles', () => {
  it('one circle per week; the current one can be ticked', () => {
    const ch = start('meat-dairy-free-shop', '2026-03-02') // 6 weeks
    const w = weeklyCircles(ch, '2026-03-04')
    expect(w).toHaveLength(6)
    expect(w[0]).toMatchObject({ state: 'today', tickKey: '2026-03-04', label: 'W1' })
    expect(w[1].state).toBe('future')
  })
  it('early in a week, last week can still be ticked late', () => {
    const ch = start('meat-dairy-free-shop', '2026-03-02')
    const w = weeklyCircles(ch, '2026-03-10') // Tue of week 2
    expect(w[0]).toMatchObject({ state: 'open', tickKey: '2026-03-08' })
    expect(w[1].state).toBe('today')
  })
  it('a done week shows done and can be undone inside the window', () => {
    const ch = t(start('meat-dairy-free-shop', '2026-03-02'), '2026-03-04', '2026-03-04')
    expect(weeklyCircles(ch, '2026-03-05')[0]).toMatchObject({ state: 'done', doneKey: '2026-03-04', tickable: true })
    expect(weeklyCircles(ch, '2026-03-08')[0].tickable).toBe(false)
  })
})

describe('trip counter', () => {
  it('can add today or up to 2 days back, once per day', () => {
    let ch = start('bike-to-padel', '2026-03-02', { tripKm: 10 })
    expect(tripOptions(ch, '2026-03-04').addable).toEqual(['2026-03-04', '2026-03-03', '2026-03-02'])
    ch = t(ch, '2026-03-04', '2026-03-04')
    const o = tripOptions(ch, '2026-03-04')
    expect(o.addable).toEqual(['2026-03-03', '2026-03-02'])
    expect(o.undoKey).toBe('2026-03-04')
    expect(o.count).toBe(1)
  })
})

describe('words', () => {
  it('progress and day names', () => {
    expect(progressText(start('no-meat-weekdays', '2026-03-02'))).toBe('0 of 20 weekdays')
    expect(progressText(start('bike-to-padel', '2026-03-02', { tripKm: 5 }))).toBe('0 of 8 trips')
    expect(dayName('2026-03-04', '2026-03-05')).toBe('yesterday')
  })
})

describe('forest plant details', () => {
  it('a growing challenge says when it started and how long it runs', () => {
    const ch = start('cold-showers', '2026-03-02')
    expect(plantDetails(ch, '2026-03-05')).toMatchObject({
      name: 'Cold showers', status: 'running', statusText: 'Growing', duration: 'Started 2 Mar, runs 4 weeks',
    })
  })
  it('a finished challenge shows its dates and length', () => {
    let ch = start('veggie-week', '2026-03-02')
    ch = t(ch, '2026-03-02', '2026-03-02')
    expect(plantDetails(ch, '2026-03-20')).toMatchObject({
      status: 'finished', duration: '2 Mar – 8 Mar (1 week)', savedKg: 3, progress: '1 of 7 days',
    })
  })
  it('a stopped challenge says "stopped"', () => {
    const ch = { ...start('cold-showers', '2026-03-02'), stoppedKey: '2026-03-11' }
    expect(plantDetails(ch, '2026-03-20')).toMatchObject({
      status: 'stopped', statusText: 'Stopped', duration: '2 Mar – 11 Mar: stopped after 10 days of 4 weeks',
    })
  })
  it('a per-trip challenge that hit its target ends on its last trip', () => {
    const ch = t(start('train-not-flight', '2026-03-02'), '2026-03-04', '2026-03-04')
    expect(plantDetails(ch, '2026-03-04').duration).toBe('2 Mar – 4 Mar (3 days)')
  })
})
