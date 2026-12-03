import { test, expect } from '@playwright/test'

// Fixed clock: Monday 2 March 2026, 10am Barcelona time.
test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-03-02T10:00:00+01:00'))
  await page.goto('/')
})

const openStart = (page) => page.getByRole('button', { name: /start a challenge|add a challenge/i }).click()
const openPreset = (page, name) => page.getByRole('button', { name: new RegExp(`^${name}`) }).click()

test('presets show in 6 categories, daily ones first and tagged', async ({ page }) => {
  await openStart(page)
  for (const cat of ['Food', 'Travel', 'Home', 'Shopping', 'Waste', 'Money']) {
    await expect(page.getByRole('heading', { name: cat })).toBeVisible()
  }
  const food = page.getByRole('region', { name: 'Food' })
  await expect(food.getByRole('listitem').first()).toContainText('grows every day')
  await expect(food.getByRole('listitem').last()).toContainText('weekly')
  // Equivalent first, kg in brackets
  await expect(food.getByRole('listitem').first()).toContainText(/Each day: like .+ \(.+ kg CO2\)/)
  await expect(food.getByRole('listitem').first()).toContainText(/If completed: like .+ \(.+ kg CO2\)/)
})

test('start a daily challenge and see it on Today', async ({ page }) => {
  await openStart(page)
  await openPreset(page, 'Cold showers')
  await expect(page.getByRole('heading', { name: 'Cold showers' })).toBeVisible()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('list', { name: 'Running challenges' })).toContainText('Cold showers')
  await expect(page.getByRole('button', { name: 'Add a challenge' })).toBeVisible()
})

test('per-km trips ask the distance, and it changes the saving', async ({ page }) => {
  await openStart(page)
  await openPreset(page, 'Bike to your hobby, not car or taxi')
  await expect(page.getByText('Round trip distance')).toBeVisible()
  await expect(page.getByText(/Each 10 km trip: .*\(1\.8 kg CO2\)/)).toBeVisible()
  await page.getByRole('button', { name: '20 km' }).click()
  await expect(page.getByText(/Each 20 km trip: .*\(3\.6 kg CO2\)/)).toBeVisible()
  await page.getByLabel('Your own distance in km').fill('7')
  await expect(page.getByText(/Each 7 km trip: .*\(1\.2 kg CO2\)/)).toBeVisible()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('list', { name: 'Running challenges' })).toContainText('Bike to your hobby, not car or taxi')
})

test('flight challenges do not ask a distance', async ({ page }) => {
  await openStart(page)
  await openPreset(page, 'Train instead of a short-haul flight')
  await expect(page.getByText('Round trip distance')).toHaveCount(0)
})

test('with 3 running, Add is hidden; challenges survive a reload', async ({ page }) => {
  for (const name of ['Cold showers', 'Keep cup', 'Eco wash']) {
    await openStart(page)
    await openPreset(page, name)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
  }
  await expect(page.getByRole('button', { name: /add a challenge/i })).toHaveCount(0)
  await page.reload()
  await expect(page.getByRole('list', { name: 'Running challenges' }).getByRole('article')).toHaveCount(3)
})

test('nudge appears with 3 running and no daily challenge', async ({ page }) => {
  for (const name of ['Eco wash', 'Zero food waste week', 'Train instead of a short-haul flight']) {
    await openStart(page)
    await openPreset(page, name)
    await page.getByRole('button', { name: 'Start', exact: true }).click()
  }
  await expect(page.getByText('a daily challenge grows your forest every day')).toBeVisible()
})

test('filters: by category, impact and effort, and clear', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start a challenge' }).click()
  await page.getByLabel('Category').selectOption('travel')
  await expect(page.getByRole('heading', { name: 'Food' })).toHaveCount(0)
  await expect(page.getByRole('button', { name: /^Bike to your hobby, not car or taxi/ })).toBeVisible()
  await page.getByLabel('Impact').selectOption('high')
  await expect(page.getByRole('button', { name: /^Bike to your hobby, not car or taxi/ })).toHaveCount(0) // 14 kg: medium
  await expect(page.getByRole('button', { name: /^Skip one flight/ })).toBeVisible()
  await page.getByLabel('Effort').selectOption('easy')
  await expect(page.getByText('No challenges match.')).toBeVisible()
  await page.getByRole('button', { name: 'Clear filters' }).click()
  await expect(page.getByRole('heading', { name: 'Food' })).toBeVisible()
})
