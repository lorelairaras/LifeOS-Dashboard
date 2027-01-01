import { expect, test } from '@playwright/test'

// TC-BACKUP-E11, E12 — the backup file is named after the owner's own day (BUG-BACKUP-01).

// Four in the morning on January 3 in Manila is still January 2 in universal time.
test.use({ timezoneId: 'Asia/Manila' })

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-02T20:00:00Z'))
  await page.goto('/dashboard/settings')
})

test('TC-BACKUP-E11: a backup is named after the local day', async ({ page }) => {
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download', exact: true }).click(),
  ])
  expect(download.suggestedFilename()).toBe('lifeos-backup-2027-01-03.json')
})

test('TC-BACKUP-E12: a protected backup is named after the local day', async ({ page }) => {
  await page.getByRole('button', { name: 'Set a password' }).click()
  const form = page.getByRole('dialog', { name: 'Protect the backup' })
  await form.getByLabel('Password', { exact: true }).fill('seven quiet green lamps')
  await form.getByLabel('Type it again').fill('seven quiet green lamps')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    form.getByRole('button', { name: 'Save protected backup' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('lifeos-backup-2027-01-03-protected.json')
})
