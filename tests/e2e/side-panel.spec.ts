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
    // The form shows the restored value too, not the undone one.
    await expect(field).toHaveValue('Refactor Budget page filters')

    await field.fill('Title B')
    await save.click()
    await expect(toastUndo(page, 'Changes saved')).toHaveCount(1) // a used toast closes
    await field.fill('Title C')
    await save.click()
    // Toasts are listed oldest first: [0] would undo "Title B", [1] "Title C".
    await expect(toastUndo(page, 'Changes saved')).toHaveCount(2)
    await toastUndo(page, 'Changes saved').nth(0).click()
    await expect(p.getByRole('heading', { name: 'Title C' })).toBeVisible()
    await expect(page.getByRole('button', { name: 'Title B', exact: true })).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: 'Refactor Budget page filters', exact: true })
    ).toHaveCount(0)

    // Clicking another record switches the panel without adding a history entry.
    await page.getByRole('button', { name: 'Draft weekly review notes', exact: true }).click()
    await expect(p.getByRole('heading', { name: 'Draft weekly review notes' })).toBeFocused()

    // Close returns focus to what opened the current record.
    await p.getByRole('button', { name: 'Close panel' }).click()
    await expect(p).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: 'Draft weekly review notes', exact: true })
    ).toBeFocused()

    // Back from an open panel returns to the list.
    await page.getByRole('button', { name: 'Title C', exact: true }).click()
    await expect(p).toBeVisible()
    await page.goBack()
    await expect(p).toHaveCount(0)
    await expect(page).toHaveURL(/\/dashboard\/tasks$/)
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
    await expect(page).toHaveURL(/open=task%3A/)
    await expect(panel(page)).toBeVisible()
    await expect(page.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'true')
    await panel(page).getByRole('button', { name: 'Close panel' }).click()

    await page
      .getByRole('button', { name: /^Follow up: / })
      .first()
      .click()
    await expect(page).toHaveURL(/open=job%3A/)
    await expect(panel(page).getByRole('heading', { name: / at / })).toBeVisible()
  })

  test('TC-PANEL-E05: wide screens: one panel at a time; moving through the calendar keeps it; nothing is hidden behind it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard/calendar?view=week')
    await page
      .getByRole('button', { name: /^Details: / })
      .first()
      .click()
    await page
      .getByRole('button', { name: /^Follow up: / })
      .first()
      .click()
    await expect(panel(page)).toHaveCount(1)
    await expect(panel(page).getByRole('heading', { name: / at / })).toBeVisible()

    await page.getByRole('button', { name: 'Next week' }).click()
    await expect(panel(page)).toHaveCount(1)
    await expect(page).toHaveURL(/open=job%3A/)

    // The page makes room: its main area ends where the panel begins.
    const panelBox = await panel(page).boundingBox()
    const mainRight = await page.locator('#main-content').evaluate((el) => {
      const r = el.getBoundingClientRect()
      return r.right - parseFloat(getComputedStyle(el).paddingRight)
    })
    expect(mainRight).toBeLessThanOrEqual(panelBox!.x)
  })

  test('TC-PANEL-E06: narrow screens: the panel fills the screen and keeps focus inside', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/dashboard/tasks')
    await page.getByRole('button', { name: 'Refactor Budget page filters', exact: true }).click()
    const p = panel(page)
    await expect(p).toHaveAttribute('aria-modal', 'true')
    const box = await p.boundingBox()
    expect(box!.width).toBe(390)
    for (let i = 0; i < 15; i++) {
      await page.keyboard.press('Tab')
      expect(await p.evaluate((el) => el.contains(document.activeElement))).toBe(true)
    }
  })
})
