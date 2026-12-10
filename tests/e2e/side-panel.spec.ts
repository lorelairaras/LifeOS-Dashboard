import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-PANEL-E — Side panel (LIFE-PANEL-001). Synthetic example data only.
// ============================================================

const panel = (page: Page) =>
  page.getByRole('dialog').filter({ has: page.getByRole('button', { name: 'Close panel' }) })
const toastUndo = (page: Page, text: string) =>
  page
    .getByRole('status')
    .locator(':scope > div')
    .filter({ hasText: text })
    .getByRole('button', { name: 'Undo' })

test.describe('Side panel', () => {
  test('TC-PANEL-E01: a task opens beside the list; save keeps it open; Escape returns focus', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard/tasks')
    const title = page.getByRole('button', {
      name: 'Review and update CV for senior roles',
      exact: true,
    })
    await title.click()

    await expect(page).toHaveURL(/open=/)
    const p = panel(page)
    await expect(
      p.getByRole('heading', { name: 'Review and update CV for senior roles' })
    ).toBeFocused()
    // The list is still on screen and usable beside the panel.
    await expect(
      page.getByRole('button', { name: 'Refactor Budget page filters', exact: true })
    ).toBeVisible()

    await p.getByLabel('Title').fill('Update CV')
    await p.getByRole('button', { name: 'Save Changes' }).click()
    await expect(p.getByRole('heading', { name: 'Update CV' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Update CV', exact: true })).toBeVisible()

    await p.getByLabel('Title').press('Escape')
    await expect(p).toHaveCount(0)
    await expect(page).not.toHaveURL(/open=/)
    await expect(page.getByRole('button', { name: 'Update CV', exact: true })).toBeFocused()
  })

  test('TC-PANEL-E02: Undo restores; a stale Undo does not overwrite; Back closes; switching works', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard/tasks')
    await page.getByRole('button', { name: 'Refactor Budget page filters', exact: true }).click()
    const p = panel(page)
    const field = p.getByLabel('Title')
    const save = p.getByRole('button', { name: 'Save Changes' })

    await field.fill('Second title')
    await save.click()
    await toastUndo(page, 'Changes saved').click()
    await expect(p.getByRole('heading', { name: 'Refactor Budget page filters' })).toBeVisible()

    await field.fill('Title B')
    await save.click()
    const firstToast = toastUndo(page, 'Changes saved').last()
    await expect(firstToast).toBeVisible()
    await field.fill('Title C')
    await save.click()
    await toastUndo(page, 'Changes saved').first().click() // the older toast's Undo
    await expect(p.getByRole('heading', { name: 'Title C' })).toBeVisible()

    // Clicking another record switches the panel.
    await page.getByRole('button', { name: 'Draft weekly review notes', exact: true }).click()
    await expect(p.getByRole('heading', { name: 'Draft weekly review notes' })).toBeFocused()

    await page.goBack()
    await expect(p.getByRole('heading', { name: 'Title C' })).toBeVisible()
    await page.goBack()
    await expect(p).toHaveCount(0)
  })

  test('TC-PANEL-E03: Jobs and Projects open in the panel; a missing id is reported', async ({
    page,
  }) => {
    await page.goto('/dashboard/jobs')
    await page
      .getByRole('button', { name: /^Edit application/ })
      .first()
      .click()
    await expect(panel(page)).toBeVisible()
    await expect(panel(page).getByRole('button', { name: /Save/ })).toBeVisible()
    await panel(page).getByRole('button', { name: 'Close panel' }).click()
    await expect(panel(page)).toHaveCount(0)

    await page.goto('/dashboard/projects')
    await page
      .getByRole('main')
      .getByRole('button', { name: /^Edit / })
      .first()
      .click()
    await expect(panel(page)).toBeVisible()

    await page.goto('/dashboard/tasks?open=no-such-task')
    await expect(panel(page).getByText('This item no longer exists.')).toBeVisible()
  })

  test('TC-PANEL-E04: Calendar opens tasks and follow-ups in the panel', async ({ page }) => {
    await page.goto('/dashboard/calendar?view=month')
    await page.getByRole('tab', { name: 'Week' }).click()
    await page
      .getByRole('button', { name: /^Details: / })
      .first()
      .click()
    await expect(page).toHaveURL(/task=/)
    await expect(panel(page)).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'true')
    await panel(page).getByRole('button', { name: 'Close panel' }).click()

    await page
      .getByRole('button', { name: /^Follow up: / })
      .first()
      .click()
    await expect(page).toHaveURL(/job=/)
    await expect(panel(page).getByRole('heading', { name: / at / })).toBeVisible()
  })
})
