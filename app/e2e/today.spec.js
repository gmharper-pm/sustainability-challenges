import { test, expect } from '@playwright/test'

// Thursday 5 March 2026, 10am Barcelona time, unless a test moves the clock.
const THU_10AM = new Date('2026-03-05T10:00:00+01:00')

async function startPreset(page, name, km) {
  await page.getByRole('button', { name: /start a challenge|add a challenge/i }).click()
  await page.getByRole('button', { name: new RegExp(`^${name}`) }).click()
  if (km) await page.getByRole('button', { name: `${km} km` }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
}
const card = (page, name) => page.getByRole('article', { name })
const total = (page) => page.getByText('Saved so far').locator('xpath=following-sibling::*[1]')

test('first visit: barren ground, 0 kg, a start button', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await expect(page.getByRole('button', { name: /barren ground/ })).toBeVisible()
  await expect(total(page)).toHaveAttribute('aria-label', '0 kg CO2')
  await expect(page.getByText('Start a challenge to plant your first sapling')).toBeVisible()
})

test('tick today: the totals count up and an equivalent shows', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await startPreset(page, 'Cold showers')
  const c = card(page, 'Cold showers')
  await c.getByRole('button', { name: /Thursday \(today\).*Tap to tick/ }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '0.6 kg CO2')
  await expect(c).toContainText('1 of 28 days')
  await expect(c).toContainText(/\+0\.6 kg: like /)
  await expect(page.getByText(/^That's like .+ \(0\.6 kg CO2\)$/)).toBeVisible()
})

test('tick up to 2 days back, never ahead', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-02T10:00:00+01:00')) // start on Monday
  await page.goto('/')
  await startPreset(page, 'Cold showers')
  await page.clock.setFixedTime(THU_10AM)
  await page.reload()
  const c = card(page, 'Cold showers')
  await expect(c.getByRole('button', { name: /Tuesday.*Tap to tick/ })).toBeVisible()
  await expect(c.getByRole('button', { name: /Wednesday.*Tap to tick/ })).toBeVisible()
  await expect(c.getByRole('button', { name: /Monday/ })).toHaveCount(0) // 3 days back
  await expect(c.getByRole('button', { name: /Friday/ })).toHaveCount(0) // ahead
  await c.getByRole('button', { name: /Tuesday.*Tap to tick/ }).click()
  await expect(c).toContainText('1 of 28 days')
})

test('a tick at 1:30am counts for the day before', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-05T01:30:00+01:00')) // early Thursday
  await page.goto('/')
  await startPreset(page, 'Cold showers')
  await expect(card(page, 'Cold showers').getByRole('button', { name: /Wednesday \(today\)/ })).toBeVisible()
})

test('undo a mis-tap: tap the ticked day again', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await startPreset(page, 'Cold showers')
  const c = card(page, 'Cold showers')
  await c.getByRole('button', { name: /Thursday.*Tap to tick/ }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '0.6 kg CO2')
  await c.getByRole('button', { name: /Thursday.*Tap to undo/ }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '0 kg CO2')
  await expect(c).toContainText('Tick undone')
})

test('weekly: one circle per week, ticked any day that week', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await startPreset(page, 'Meat- and dairy-free weekly shop')
  const c = card(page, 'Meat- and dairy-free weekly shop')
  await expect(c.getByRole('list', { name: 'Weeks' }).getByRole('listitem')).toHaveCount(6)
  await c.getByRole('button', { name: /Week 1.*Tap to tick/ }).click()
  await expect(c).toContainText('1 of 6 weeks')
  await expect(c.getByRole('button', { name: /Week 2/ })).toHaveCount(0)
})

test('per-trip: +1 trip counts once a day, with the chosen distance; undo works', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await startPreset(page, 'Bike to your hobby, not car or taxi', 20)
  const c = card(page, 'Bike to your hobby, not car or taxi')
  await c.getByRole('button', { name: '+1 trip' }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '3.6 kg CO2') // 20 km × 0.18
  await expect(c.getByRole('button', { name: '+1 trip' })).toHaveCount(0) // once a day
  await expect(c).toContainText('1 of 8 trips')
  await c.getByRole('button', { name: "Undo today's trip" }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '0 kg CO2')
})

test('ticks are saved: they survive a reload', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await startPreset(page, 'Cold showers')
  await card(page, 'Cold showers').getByRole('button', { name: /Thursday.*Tap to tick/ }).click()
  await page.reload()
  await expect(total(page)).toHaveAttribute('aria-label', '0.6 kg CO2')
})

test('tapping the forest strip opens the Forest tab', async ({ page }) => {
  await page.clock.setFixedTime(THU_10AM)
  await page.goto('/')
  await page.getByRole('button', { name: /Open the forest/ }).click()
  await expect(page.getByRole('button', { name: 'Forest' })).toHaveAttribute('aria-current', 'page')
})
