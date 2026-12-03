// Each challenge gets its own colour from saved, today or sky (DESIGN.md).
const COLOURS = ['text-saved', 'text-sky', 'text-today']

export function challengeColour(index) {
  return COLOURS[index % COLOURS.length]
}

// Barren brown to green as the total grows (t = 0..1). Flat colour, mixed in steps.
export function groundColour(t) {
  const barren = [92, 72, 52]
  const green = [47, 107, 79]
  const c = barren.map((b, i) => Math.round(b + (green[i] - b) * t))
  return `rgb(${c.join(',')})`
}
