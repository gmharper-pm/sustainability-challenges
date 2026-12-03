// Words and numbers shown on screen. Savings never round up.

import { pickComparison } from './picker'

// "under 0.1 kg", "0.6 kg", "12 kg", "1,850 kg"
export function kgText(kg) {
  if (kg > 0 && kg < 0.1) return 'under 0.1 kg'
  if (kg < 10) return `${(Math.floor(kg * 10) / 10).toLocaleString('en')} kg`
  return `${Math.floor(kg).toLocaleString('en')} kg`
}

export function lengthText(weeks) {
  return weeks === 1 ? '1 week' : `${weeks} weeks`
}

export function kindTag(preset) {
  if (preset.kind === 'daily') return preset.days === 'weekdays' ? 'daily, weekdays' : 'daily'
  if (preset.kind === 'weekly') return 'weekly'
  return 'per-trip'
}

// What one tick is called: "Each day", "Each weekday", "Each week", "Each trip", "Each 10 km trip"
export function perTickLabel(preset, tripKm) {
  if (preset.kind === 'daily') return preset.days === 'weekdays' ? 'Each weekday' : 'Each day'
  if (preset.kind === 'weekly') return 'Each week'
  if (typeof preset.perKm === 'number') return `Each ${tripKm} km trip`
  return 'Each trip'
}

// How many ticks a full run of a preset has (before starting, so no start date):
// daily counts every day (or weekday) in its weeks.
export function presetTicks(preset) {
  if (preset.kind === 'daily') return preset.weeks * (preset.days === 'weekdays' ? 5 : 7)
  if (preset.kind === 'weekly') return preset.weeks
  return preset.target
}

export function presetPerTickKg(preset, tripKm = 10) {
  return typeof preset.perKm === 'number' ? preset.perKm * tripKm : preset.co2PerTick
}

// "like a banana (0.2 kg CO2)" — the equivalent comes first, kg in brackets.
export function savingText(kg, today) {
  const c = pickComparison(kg, today)
  const amount = `${kgText(kg)} CO2`
  return c ? `like ${c.text} (${amount})` : amount
}

export function estimateLabel(preset) {
  return preset.rough ? 'Rough estimate' : 'Estimated'
}

// 'low' | 'medium' | 'high', from the CO2 saved if completed (per-km ones at 10 km).
export function presetImpact(preset) {
  const kg = presetPerTickKg(preset) * presetTicks(preset)
  return kg >= 40 ? 'high' : kg >= 10 ? 'medium' : 'low'
}
