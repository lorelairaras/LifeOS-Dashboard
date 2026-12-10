import { test, expect } from '@playwright/test'

// ============================================================
// TC-QC — LIFE-INBOX-001 Quick capture.
// ============================================================

test.describe('Quick capture', () => {
  test('TC-QC-001: Alt+C captures a task that appears in Tasks; Undo removes it', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Alt+c')
    const dialog = page.getByRole('dialog', { name: 'Quick capture' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByLabel('What do you want to remember?')).toBeFocused()
    await page.keyboard.type('Email the landlord about the lease')
    await page.keyboard.press('Enter')
    await expect(dialog).toHaveCount(0)
    await expect(page.getByRole('status').getByText('Captured as a task')).toBeVisible()

    // A second capture, undone, must not reach Tasks.
    await page.keyboard.press('Alt+c')
    await dialog.getByLabel('What do you want to remember?').fill('Undone capture')
    await page.keyboard.press('Enter')
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()

    await page.goto('/dashboard/tasks')
    await expect(
      page.getByRole('main').getByText('Email the landlord about the lease').first()
    ).toBeVisible()
    await expect(page.getByRole('main').getByText('Undone capture')).toHaveCount(0)
  })

  test('TC-QC-002: an idea becomes a page in Inbox with its extra lines as text', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/dashboard')
    if (isMobile)
      await page
        .getByRole('button', { name: /open menu|menu/i })
        .first()
        .click()
    await page.getByRole('button', { name: 'Quick capture' }).first().click()
    const dialog = page.getByRole('dialog', { name: 'Quick capture' })
    await dialog.getByText('Idea', { exact: true }).click()
    const field = dialog.getByLabel('What do you want to remember?')
    await field.fill('Habit heatmap for the year\nShow a year grid like a contribution graph')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await expect(page.getByRole('status').getByText('Captured as an idea in Inbox')).toBeVisible()

    await page.goto('/dashboard/pages')
    await page.getByRole('main').getByRole('link', { name: 'Habit heatmap for the year' }).click()
    await expect(
      page.getByRole('main').getByText('Show a year grid like a contribution graph')
    ).toBeVisible()
  })

  test('TC-QC-003: Undo removes a captured note', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Alt+c')
    const dialog = page.getByRole('dialog', { name: 'Quick capture' })
    await dialog.getByText('Note', { exact: true }).click()
    await dialog.getByLabel('What do you want to remember?').fill('Throwaway note')
    await dialog.getByRole('button', { name: 'Save' }).click()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await page.goto('/dashboard/pages')
    await expect(page.getByRole('main').getByRole('link', { name: 'Throwaway note' })).toHaveCount(
      0
    )
  })
})
