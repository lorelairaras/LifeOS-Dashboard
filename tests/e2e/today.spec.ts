import { test, expect } from '@playwright/test'

// ============================================================
// TC-TD-E — Today: focus, due tasks, habits, follow-ups, reflection.
// ============================================================

test.describe('Today', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/today')
    await expect(page.getByRole('heading', { level: 1, name: 'Today' })).toBeVisible()
  })

  test('TC-TD-E01: shows overdue and due-today tasks from the demo data', async ({ page }) => {
    const due = page.getByRole('region', { name: /^Due/ })
    await expect(due.getByText('Finish portfolio case study write-up')).toBeVisible()
    await expect(due.getByText('Review and update CV for senior roles')).toBeVisible()
    await expect(due.getByText('due yesterday')).toBeVisible()
    // Done tasks never appear.
    await expect(due.getByText('Write three new frontend prompts')).toHaveCount(0)
  })

  test('TC-TD-E02: ticking a task off removes it from Today', async ({ page }) => {
    const due = page.getByRole('region', { name: /^Due/ })
    await due.getByRole('button', { name: 'Mark "Refactor Budget page filters" as done' }).click()
    await expect(due.getByText('Refactor Budget page filters')).toHaveCount(0)
  })

  test('TC-TD-E03: a quick-added task is due today and appears straight away', async ({ page }) => {
    const input = page.getByLabel('Add a task for today')
    await input.fill('Call the landlord')
    await input.press('Enter')
    await expect(page.getByRole('region', { name: /^Due/ }).getByText('Call the landlord')).toBeVisible()
    await expect(input).toHaveValue('')
  })

  test('TC-TD-E04: habits can be checked off for today', async ({ page }) => {
    const habit = page.getByRole('region', { name: 'Habits' }).getByRole('button', { name: /No social media before noon/ })
    await expect(habit).toHaveAttribute('aria-pressed', 'false')
    await habit.click()
    await expect(habit).toHaveAttribute('aria-pressed', 'true')
  })

  test('TC-TD-E05: focus and reflection are kept after a reload', async ({ page }) => {
    await page.getByLabel('One thing that would make today a good day').fill('Ship the Today page')
    await page.getByLabel('End of the day reflection').fill('Good progress')
    await page.reload()
    await expect(page.getByLabel('One thing that would make today a good day')).toHaveValue('Ship the Today page')
    await expect(page.getByLabel('End of the day reflection')).toHaveValue('Good progress')
  })

  test('TC-TD-E06: upcoming follow-ups are listed', async ({ page }) => {
    const followUps = page.getByRole('region', { name: /Follow-ups this week/ })
    await expect(followUps.getByText('Veilworks')).toBeVisible()
    await expect(followUps.getByText('tomorrow')).toBeVisible()
  })
})
