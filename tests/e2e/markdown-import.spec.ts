import path from 'node:path'
import { test, expect } from '@playwright/test'

// ============================================================
// TC-IM-E — LIFE-IMPORT-001 Markdown folder import.
// Uses tests/fixtures/sample-vault: synthetic content only.
// ============================================================

const VAULT = path.join(process.cwd(), 'tests', 'fixtures', 'sample-vault')

async function openPreview(page: import('@playwright/test').Page) {
  await page.goto('/dashboard/pages')
  await page.getByRole('button', { name: 'Import folder' }).click()
  const dialog = page.getByRole('dialog', { name: 'Import a Markdown folder' })
  await dialog.getByTestId('import-folder-input').setInputFiles(VAULT)
  const preview = dialog.getByRole('region', { name: 'Import preview' })
  await expect(preview).toBeVisible()
  return { dialog, preview }
}

test.describe('Markdown folder import', () => {
  test('TC-IM-E01: preview, import, nested pages and working links', async ({ page }) => {
    const { dialog, preview } = await openPreview(page)
    await expect(preview.getByText('“sample-vault”')).toBeVisible()
    // Root + 2 folders + 2 files (README becomes the root's content; .obsidian and .txt are left out).
    await expect(dialog.getByRole('button', { name: 'Import 5 pages' })).toBeEnabled()
    await expect(preview.getByText('2 of 2')).toBeVisible()
    await expect(preview.getByText('1 files skipped')).toBeVisible()

    await dialog.getByRole('button', { name: 'Import 5 pages' }).click()
    await expect(page.getByRole('status').getByText('Imported 5 pages')).toBeVisible()
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]+$/)
    const main = page.getByRole('main')
    await expect(main.getByText('Start with the')).toBeVisible()

    // The root's link to the study plan opens the imported page.
    await main.getByRole('link', { name: 'study plan' }).click()
    await expect(page.getByRole('main').getByText('SQL basics')).toBeVisible()

    // The import survives a reload.
    await page.reload()
    await expect(page.getByRole('main').getByText('SQL basics')).toBeVisible()
  })

  test('TC-IM-E02: Undo removes the import; a second import can replace the first', async ({
    page,
  }) => {
    let { dialog } = await openPreview(page)
    await dialog.getByRole('button', { name: 'Import 5 pages' }).click()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages$/)
    await expect(page.getByRole('main').getByRole('link', { name: 'sample-vault' })).toHaveCount(0)
    ;({ dialog } = await openPreview(page))
    await dialog.getByRole('button', { name: 'Import 5 pages' }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]+$/)
    const firstImport = page.url()

    ;({ dialog } = await openPreview(page))
    const replace = dialog.getByRole('checkbox', { name: /Replace the earlier import/ })
    await expect(replace).toBeVisible()
    await replace.check()
    await dialog.getByRole('button', { name: 'Import 5 pages' }).click()
    await page.goto('/dashboard/pages')
    const roots = page.getByRole('main').getByRole('link', { name: 'sample-vault', exact: true })
    await expect(roots).toHaveCount(1)

    // Undo after Replace puts the earlier import back, in one save that survives a reload.
    ;({ dialog } = await openPreview(page))
    await dialog.getByRole('checkbox', { name: /Replace the earlier import/ }).check()
    await dialog.getByRole('button', { name: 'Import 5 pages' }).click()
    const replacedUrl = page.url()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages$/)
    await page.reload()
    await expect(roots).toHaveCount(1)
    await page.goto(replacedUrl)
    await expect(page.getByRole('main').getByText('Start with the')).toHaveCount(0)
    expect(firstImport).not.toBe(replacedUrl)
  })
})
