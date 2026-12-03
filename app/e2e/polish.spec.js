import { test, expect } from '@playwright/test'

// Friday 20 March 2026, 10am Barcelona time.
const NOW = new Date('2026-03-20T10:00:00+01:00')

const frozen = (name, kind, lengthDays, co2PerTick, extra = {}) => ({
  name, category: 'x', kind, lengthDays, days: 'all', target: null, co2PerTick, rough: false, icon: 'leaf', source: 'x', ...extra,
})
const days = (from, n) => Array.from({ length: n }, (_, i) => `2026-03-${String(from + i).padStart(2, '0')}`)

const veg = { id: 'veg', presetId: 'veggie-week', startKey: '2026-03-02', ticks: days(2, 7), frozen: frozen('Veggie for a week', 'daily', 7, 3) }
const cold = { id: 'cold', presetId: 'cold-showers', startKey: '2026-03-16', ticks: days(16, 4), frozen: frozen('Cold showers', 'daily', 28, 0.6) }

async function seed(page, challenges) {
  await page.clock.setFixedTime(NOW)
  await page.addInitScript((data) => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('sustainability-challenges', JSON.stringify(data))
      sessionStorage.setItem('seeded', '1')
    }
  }, { version: 1, challenges })
  await page.goto('/')
}
const card = (page, name) => page.getByRole('article', { name })
const total = (page) => page.getByText('Saved so far').locator('xpath=following-sibling::*[1]')

test('stop asks first, and keeps what it grew', async ({ page }) => {
  await seed(page, [cold])
  const c = card(page, 'Cold showers')
  await c.getByRole('button', { name: 'Stop', exact: true }).click()
  await expect(c.getByText('Stop this challenge? Your 2.4 kg of CO2 saved stays in your forest.')).toBeVisible()
  await c.getByRole('button', { name: 'Keep going' }).click()
  await expect(c.getByRole('button', { name: 'Stop it' })).toHaveCount(0)

  await c.getByRole('button', { name: 'Stop', exact: true }).click()
  await c.getByRole('button', { name: 'Stop it' }).click()
  await expect(card(page, 'Cold showers')).toHaveCount(0)
  await expect(page.getByText(/Stopped "Cold showers"\. Its CO2 saved stays in your forest/)).toBeVisible()
  await expect(total(page)).toHaveAttribute('aria-label', '2.4 kg CO2')
  await expect(page.getByRole('region', { name: /^Finished/ })).toHaveCount(0) // no finished card for a stop

  await page.getByRole('button', { name: 'Forest', exact: true }).click()
  await page.getByRole('button', { name: /Cold showers: plant/ }).click()
  await expect(page.getByRole('region', { name: 'Cold showers details' })).toContainText('Stopped')
})

test('a finished challenge shows once, with a way to see it', async ({ page }) => {
  await seed(page, [veg])
  const finished = page.getByRole('region', { name: 'Finished: Veggie for a week' })
  await expect(finished).toContainText("21 kg saved")
  await expect(finished).toContainText("It's now a tree in your forest.")
  await finished.getByRole('button', { name: 'Nice' }).click()
  await expect(finished).toHaveCount(0)
  await page.reload()
  await expect(page.getByText('Saved so far')).toBeVisible()
  await expect(finished).toHaveCount(0)
})

test('"See it" opens the forest', async ({ page }) => {
  await seed(page, [veg])
  await page.getByRole('button', { name: 'See it' }).click()
  await expect(page.getByText('Your forest')).toBeVisible()
})

test('restart a challenge done before: a second, separate run', async ({ page }) => {
  await seed(page, [{ ...cold, stoppedKey: '2026-03-19', seenEnd: true }])
  await page.getByRole('button', { name: 'Start a challenge' }).click()
  const row = page.getByRole('button', { name: /^Cold showers/ })
  await expect(row).toContainText('done before')
  await row.click()
  await expect(page.getByText("You've done this before.")).toBeVisible()
  await page.getByRole('button', { name: 'Start again' }).click()
  await expect(card(page, 'Cold showers')).toContainText('0 of 28 days')
  await page.getByRole('button', { name: 'Forest', exact: true }).click()
  await expect(page.getByRole('group', { name: /Forest with 2/ })).toBeVisible()
})

test("a running challenge can't be started twice", async ({ page }) => {
  await seed(page, [cold])
  await page.getByRole('button', { name: 'Add a challenge' }).click()
  const row = page.getByRole('button', { name: /^Cold showers/ })
  await expect(row).toContainText('running now')
  await row.click()
  await expect(page.getByRole('button', { name: 'Already running' })).toBeDisabled()
})

test('back up downloads a file; restore checks it, asks, then replaces', async ({ page }) => {
  await seed(page, [cold])
  await page.getByRole('button', { name: 'Your data' }).click()
  await expect(page.getByText('Downloads a file with 1 challenge (2.4 kg saved).')).toBeVisible()

  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Back up', exact: true }).click()
  const file = await download
  expect(file.suggestedFilename()).toBe('sustainability-challenges-backup-2026-03-20.json')

  // A bad file changes nothing.
  await page.getByLabel('Backup file').setInputFiles({ name: 'x.json', mimeType: 'application/json', buffer: Buffer.from('nope') })
  await expect(page.getByText('Not a backup file. Nothing was changed.')).toBeVisible()

  // A good one asks first; cancel keeps the current data.
  const backup = JSON.stringify({ version: 1, challenges: [{ ...veg, seenEnd: true }, cold] })
  await page.getByLabel('Backup file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backup) })
  await expect(page.getByText(/Replace 1 challenge on this device with the backup's 2 challenges \(23 kg saved\)/)).toBeVisible()
  await page.getByRole('button', { name: 'Cancel' }).click()
  await page.getByLabel('Backup file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(backup) })
  await page.getByRole('button', { name: 'Replace' }).click()
  await expect(page.getByText('Restored 2 challenges.')).toBeVisible()

  await page.getByRole('button', { name: 'Today' }).click()
  await expect(total(page)).toHaveAttribute('aria-label', '23 kg CO2') // 21 + 2.4, whole kg above 10
})
