import { test, expect } from '@playwright/test'

test('first visit: intro, how it works, 0 kg CO2, ghost forest and a start button', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Small swaps. A growing forest.' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible()
  await expect(page.getByLabel('0 kg CO2')).toBeVisible()
  await expect(page.getByText('Start a challenge to plant your first sapling')).toBeVisible()
  await expect(page.getByText('Your forest grows here')).toBeVisible()
  await expect(page.getByRole('button', { name: 'Start a challenge' })).toBeVisible()
})

test('the intro goes once a challenge is started', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Start a challenge' }).click()
  await page.getByRole('button', { name: /^Cold showers/ }).click()
  await page.getByRole('button', { name: 'Start', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'How it works' })).toHaveCount(0)
  await expect(page.getByText('Your forest grows here')).toHaveCount(0)
})
