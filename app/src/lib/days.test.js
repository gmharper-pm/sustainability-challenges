import { describe, it, expect } from 'vitest'
import { dayKey, addDays, diffDays, weekday, isWeekday, daysBetween, tickableDays, canTickDay } from './days'

// Local times: new Date(y, monthIndex, d, h, m)
describe('dayKey: a day ends at 3am', () => {
  it('1:30am on Tuesday counts as Monday', () => {
    // 3 March 2026 is a Tuesday
    expect(dayKey(new Date(2026, 2, 3, 1, 30))).toBe('2026-03-02')
  })
  it('2:59am still counts as the day before', () => {
    expect(dayKey(new Date(2026, 2, 3, 2, 59))).toBe('2026-03-02')
  })
  it('3:00am starts the new day', () => {
    expect(dayKey(new Date(2026, 2, 3, 3, 0))).toBe('2026-03-03')
  })
  it('just after midnight on 1 January counts as 31 December', () => {
    expect(dayKey(new Date(2027, 0, 1, 0, 10))).toBe('2026-12-31')
  })
  it('works on clock-change nights (last Sunday of March and October)', () => {
    expect(dayKey(new Date(2026, 2, 29, 1, 30))).toBe('2026-03-28')
    expect(dayKey(new Date(2026, 2, 29, 4, 0))).toBe('2026-03-29')
    expect(dayKey(new Date(2026, 9, 25, 2, 30))).toBe('2026-10-24')
    expect(dayKey(new Date(2026, 9, 25, 3, 30))).toBe('2026-10-25')
  })
})

describe('calendar maths', () => {
  it('a 2-week challenge started 2 March ends 15 March', () => {
    expect(addDays('2026-03-02', 14 - 1)).toBe('2026-03-15')
  })
  it('crosses months, years and clock changes', () => {
    expect(addDays('2026-02-27', 3)).toBe('2026-03-02')
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30')
    expect(diffDays('2026-03-28', '2026-03-30')).toBe(2)
    expect(diffDays('2026-03-05', '2026-03-02')).toBe(-3)
  })
  it('knows weekdays', () => {
    expect(weekday('2026-03-02')).toBe(0) // Monday
    expect(weekday('2026-03-08')).toBe(6) // Sunday
    expect(isWeekday('2026-03-06')).toBe(true) // Friday
    expect(isWeekday('2026-03-07')).toBe(false) // Saturday
  })
  it('lists days inclusive', () => {
    expect(daysBetween('2026-03-01', '2026-03-03')).toEqual(['2026-03-01', '2026-03-02', '2026-03-03'])
  })
})

describe('ticking window: up to 2 days back, never ahead', () => {
  const thursday = '2026-03-05'
  it('on Thursday you can tick Tuesday, Wednesday or Thursday', () => {
    expect(tickableDays(thursday)).toEqual(['2026-03-05', '2026-03-04', '2026-03-03'])
    expect(canTickDay('2026-03-03', thursday)).toBe(true)
  })
  it('not Monday (3 days back) and not Friday (ahead)', () => {
    expect(canTickDay('2026-03-02', thursday)).toBe(false)
    expect(canTickDay('2026-03-06', thursday)).toBe(false)
  })
})
