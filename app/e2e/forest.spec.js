import { test, expect } from '@playwright/test'

// Friday 20 March 2026, 10am Barcelona time.
const NOW = new Date('2026-03-20T10:00:00+01:00')

const frozen = (name, kind, lengthDays, co2PerTick, extra = {}) => ({
  name, category: 'x', kind, lengthDays, days: 'all', target: null, co2PerTick, rough: false, icon: 'leaf', source: 'x', ...extra,
})
const days = (from, n) => Array.from({ length: n }, (_, i) => `2026-03-${String(from + i).padStart(2, '0')}`)

// A finished week, a stopped challenge, a flight, and one still growing.
const SAVED = {
  version: 1,
  challenges: [
    { id: 'veg', presetId: 'veggie-week', startKey: '2026-03-02', ticks: days(2, 7), frozen: frozen('Veggie for a week', 'daily', 7, 3) },
    { id: 'cold', presetId: 'cold-showers', startKey: '2026-03-02', stoppedKey: '2026-03-11', ticks: days(2, 10), frozen: frozen('Cold showers', 'daily', 28, 0.6) },
    { id: 'train', presetId: 'train-not-flight', startKey: '2026-03-03', ticks: ['2026-03-10'], frozen: frozen('Train instead of a short-haul flight', 'trip', 84, 115, { target: 1 }) },
    { id: 'cup', presetId: 'keep-cup', startKey: '2026-03-18', ticks: ['2026-03-18', '2026-03-19'], frozen: frozen('Keep cup, no disposable cups', 'daily', 28, 0.05) },
  ],
}

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOW)
  await page.addInitScript((data) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sustainability-challenges', JSON.stringify(data))
      sessionStorage.setItem('seeded', '1')
    }
  }, SAVED)
  await page.goto('/')
  await page.getByRole('button', { name: 'Forest', exact: true }).click()
})

test('shows the total, a comparison, and every challenge as a plant or tree', async ({ page }) => {
  await expect(page.getByText('Your forest')).toBeVisible()
  await expect(page.getByText(/^That's like .+ \(142 kg CO2\)$/)).toBeVisible() // 21 + 6 + 115 + 0.1
  const forest = page.getByRole('group', { name: /Forest with 4/ })
  await expect(forest.getByRole('button')).toHaveCount(4)
  await expect(forest.getByRole('button', { name: /Veggie for a week: tree/ })).toBeVisible() // 21 × 1.5 = 31.5 kg
  await expect(forest.getByRole('button', { name: /Cold showers: plant/ })).toBeVisible() // 6 × 1.5 = 9 kg
  await expect(forest.getByRole('button', { name: /Train instead.*: tree/ })).toBeVisible()
})

test('tap a tree: name, CO2 saved, equivalent, duration', async ({ page }) => {
  await page.getByRole('button', { name: /Veggie for a week: tree/ }).click()
  const d = page.getByRole('region', { name: 'Veggie for a week details' })
  await expect(d).toContainText('Finished')
  await expect(d).toContainText('21 kg')
  await expect(d).toContainText(/That's\s*like /)
  await expect(d).toContainText('2 Mar – 8 Mar (1 week)')
})

test('a stopped challenge says "stopped" and keeps what it grew', async ({ page }) => {
  await page.getByRole('button', { name: /Cold showers/ }).click()
  const d = page.getByRole('region', { name: 'Cold showers details' })
  await expect(d).toContainText('Stopped')
  await expect(d).toContainText('6 kg')
  await expect(d).toContainText('stopped after 10 days of 4 weeks')
})

test('a growing sapling can be tapped too, and tiny savings say "under 0.1 kg"', async ({ page }) => {
  await page.getByRole('button', { name: /Keep cup/ }).click()
  const d = page.getByRole('region', { name: 'Keep cup, no disposable cups details' })
  await expect(d).toContainText('Growing')
  await expect(d).toContainText('0.1 kg') // 2 × 0.05
  await d.getByRole('button', { name: 'Close details' }).click()
  await expect(d).toHaveCount(0)
})

test('no ticking on the Forest tab', async ({ page }) => {
  await expect(page.getByRole('button', { name: /Tap to tick|\+1 trip/ })).toHaveCount(0)
})

test('the forest looks the same after a reload', async ({ page }) => {
  const forest = page.getByRole('group', { name: /Forest with 4/ })
  const before = await forest.innerHTML()
  await page.reload()
  await page.getByRole('button', { name: 'Forest', exact: true }).click()
  expect(await page.getByRole('group', { name: /Forest with 4/ }).innerHTML()).toBe(before)
})
