import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-WK-E — Week planner (LIFE-WEEK-001). Uses the synthetic example data, whose dates are
// relative to the real today, so the tests find "today" by its label.
// ============================================================

const todayColumn = (page: Page) => page.getByRole('region', { name: /, today$/ })

test.describe('Week planner', () => {
  test('TC-WK-E01: add a task for today, tick it done, Undo; it shows in Tasks', async ({
    page,
  }) => {
    await page.goto('/dashboard/week')
    const day = todayColumn(page)
    await day.getByRole('textbox', { name: /^Add a task for / }).fill('Book dentist')
    await day.getByRole('textbox', { name: /^Add a task for / }).press('Enter')
    await expect(page.getByRole('status').getByText(/^Added Book dentist for /)).toBeVisible()

    const box = day.getByRole('checkbox', { name: 'Done: Book dentist' })
    await expect(box).not.toBeChecked()
    await box.check()
    await expect(box).toBeChecked()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(box).not.toBeChecked()

    await page.goto('/dashboard/tasks')
    await expect(page.getByText('Book dentist')).toBeVisible()
  })

  test('TC-WK-E02: week navigation; habits tick today but not on future days', async ({ page }) => {
    await page.goto('/dashboard/week')
    const label = page.getByRole('heading', { level: 2 })
    const thisWeek = await label.textContent()
    await expect(page.getByRole('button', { name: 'This week' })).toBeDisabled()

    await page.getByRole('button', { name: 'Next week' }).click()
    await expect(label).not.toHaveText(thisWeek ?? '')
    await expect(todayColumn(page)).toHaveCount(0)
    // Every day next week is in the future: habit buttons are read-only.
    const firstHabit = page
      .getByRole('group', { name: 'Habits' })
      .first()
      .getByRole('button')
      .first()
    await expect(firstHabit).toBeDisabled()

    await page.getByRole('button', { name: 'This week' }).click()
    await expect(label).toHaveText(thisWeek ?? '')
    const habit = todayColumn(page)
      .getByRole('group', { name: 'Habits' })
      .getByRole('button')
      .first()
    const before = await habit.getAttribute('aria-pressed')
    await habit.click()
    await expect(habit).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
  })

  test('TC-WK-E03: reachable from the sidebar and Ctrl+K', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard')
    await page.locator('aside').getByRole('link', { name: 'Week', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard\/week$/)
    await expect(page.getByTestId('week-summary')).toContainText('habit check-ins')

    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await page.keyboard.press('Control+k')
    const search = page.getByRole('dialog', { name: 'Search' })
    await search.getByRole('combobox').fill('Week')
    await search.getByRole('option', { name: /^Week\b(?!ly)/ }).click()
    await expect(page).toHaveURL(/\/dashboard\/week$/)
  })
})
