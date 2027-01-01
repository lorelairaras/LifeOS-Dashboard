import { test, expect, type Page } from '@playwright/test'

/** Agrees to a change of all data, and waits until the page has opened again with the new data. */
async function confirmAndReload(page: Page, name: string) {
  const loaded = page.waitForEvent('load')
  await page.getByRole('alertdialog').getByRole('button', { name, exact: true }).click()
  await loaded
}

// ============================================================
// TC-DP — Demo mode keeps edits in this browser (all modules), and can be reset.
// Covers the MVP "works end to end without an account" requirement.
// ============================================================

test.describe('Demo persistence', () => {
  test('TC-DP-001: a new task survives a reload', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('button', { name: /add task/i }).first().click()
    const modal = page.getByRole('dialog')
    await modal.getByLabel(/title/i).fill('Persisted task')
    await modal.getByRole('button', { name: /create task/i }).click({ force: true })
    await expect(page.getByText('Persisted task').first()).toBeVisible()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Tasks', level: 1 })).toBeVisible()
    await expect(page.getByText('Persisted task').first()).toBeVisible()
  })

  test('TC-DP-002: a deleted habit stays deleted after a reload', async ({ page }) => {
    await page.goto('/dashboard/habits')
    const del = page.getByRole('button', { name: 'Delete habit Exercise' })
    await expect(del).toBeVisible()
    await del.click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(del).toHaveCount(0)
    await page.reload()
    await expect(page.getByText('Morning pages')).toBeVisible()
    await expect(del).toHaveCount(0)
  })

  test('TC-DP-003: reset (from the banner link to Settings, with a confirm) brings back the example data', async ({ page }) => {
    await page.goto('/dashboard/pages')
    await page.getByRole('button', { name: 'Delete page Books to read this year' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toHaveCount(0)
    await page.getByRole('link', { name: 'Back up your data' }).click()
    await page.getByRole('button', { name: 'Reset', exact: true }).click()
    await confirmAndReload(page, 'Reset')
    await page.goto('/dashboard/pages')
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toBeVisible()
  })
})

test.describe('Your data (Settings)', () => {
  test('TC-DP-004: start blank empties the workspace, and a backup restores it', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await expect(page.getByRole('heading', { name: 'Tasks', level: 1 })).toBeVisible()

    // Back up the example data first.
    await page.goto('/dashboard/settings')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download' }).click(),
    ])
    expect(download.suggestedFilename()).toMatch(/^lifeos-backup-\d{4}-\d{2}-\d{2}\.json$/)
    const backupPath = await download.path()

    await page.getByRole('button', { name: 'Start blank' }).click()
    await confirmAndReload(page, 'Start blank')
    await page.goto('/dashboard/pages')
    // The page must be drawn first. An empty page has no links either.
    await expect(page.getByRole('main').getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Getting started' })).toHaveCount(0)

    await page.goto('/dashboard/settings')
    await page.getByTestId('backup-file').setInputFiles(backupPath)
    await confirmAndReload(page, 'Restore')
    await page.goto('/dashboard/pages')
    await expect(page.getByRole('main').getByRole('link', { name: 'Getting started' })).toBeVisible()
  })

  test('TC-DP-005: a file that is not a backup is refused with a clear message', async ({ page }) => {
    await page.goto('/dashboard/settings')
    await page.getByTestId('backup-file').setInputFiles({
      name: 'notes.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{"hello":"world"}'),
    })
    await page.getByRole('alertdialog').getByRole('button', { name: 'Restore' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'not a LifeOS backup' })).toBeVisible()
  })
})
