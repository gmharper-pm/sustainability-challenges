import { describe, it, expect } from 'vitest'
import { kgText, perTickLabel, presetImpact, presetTicks, kindTag, savingText } from './format'
import { getPreset, PRESETS } from '../data/presets'

describe('kgText never rounds up', () => {
  it('shows tiny savings as "under 0.1 kg"', () => {
    expect(kgText(0.05)).toBe('under 0.1 kg')
    expect(kgText(0.08)).toBe('under 0.1 kg')
  })
  it('rounds down to 1 decimal under 10, whole kg above', () => {
    expect(kgText(0.69)).toBe('0.6 kg')
    expect(kgText(4.4)).toBe('4.4 kg')
    expect(kgText(14.9)).toBe('14 kg')
    expect(kgText(1850)).toBe('1,850 kg')
    expect(kgText(0)).toBe('0 kg')
  })
})

describe('preset wording', () => {
  it('names the tick', () => {
    expect(perTickLabel(getPreset('no-meat-weekdays'))).toBe('Each weekday')
    expect(perTickLabel(getPreset('eco-wash'))).toBe('Each week')
    expect(perTickLabel(getPreset('bike-to-padel'), 10)).toBe('Each 10 km trip')
    expect(perTickLabel(getPreset('train-not-flight'))).toBe('Each trip')
    expect(kindTag(getPreset('no-meat-weekdays'))).toBe('daily, weekdays')
  })
  it('counts ticks for a full run', () => {
    expect(presetTicks(getPreset('no-meat-weekdays'))).toBe(20)
    expect(presetTicks(getPreset('meat-dairy-free-shop'))).toBe(6)
    expect(presetTicks(getPreset('bike-to-padel'))).toBe(8)
  })
  it('puts the equivalent first, kg in brackets', () => {
    expect(savingText(150, '2026-03-02')).toMatch(/^like .+ \(150 kg CO2\)$/)
  })
  it('every preset has an equivalent for one tick and for completing it', () => {
    for (const p of PRESETS) {
      const one = typeof p.perKm === 'number' ? p.perKm * 10 : p.co2PerTick
      expect(savingText(one, '2026-03-02')).toMatch(/^like /)
      expect(savingText(one * presetTicks(p), '2026-03-02')).toMatch(/^like /)
    }
  })
})

describe('impact and effort', () => {
  it('impact comes from the full-completion CO2', () => {
    expect(presetImpact(getPreset('reusable-bags'))).toBe('low') // 0.2 kg
    expect(presetImpact(getPreset('cold-showers'))).toBe('medium') // 16.8 kg
    expect(presetImpact(getPreset('skip-one-flight'))).toBe('high') // 150 kg
  })
  it('every preset has an effort rating', () => {
    for (const p of PRESETS) expect(['easy', 'medium', 'hard']).toContain(p.effort)
  })
})
