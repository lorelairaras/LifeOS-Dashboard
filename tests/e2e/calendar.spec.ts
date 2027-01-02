import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-WK-E — Calendar (LIFE-WEEK-001). Uses the synthetic example data, whose dates are
// relative to the real today, so the tests find "today" by its label.
// ============================================================

const todayColumn = (page: Page) => page.getByRole('region', { name: /, today$/ })

test.describe('Calendar', () => {
  test('TC-WK-E01: add a task for today, tick it done, Undo; it shows in Tasks', async ({
    page,
  }) => {
    await page.goto('/dashboard/calendar')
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
    await page.goto('/dashboard/calendar?view=week')
    const label = page.getByRole('heading', { level: 2 })
    const thisWeek = await label.textContent()
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeDisabled()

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

    await page.getByRole('button', { name: 'Today', exact: true }).click()
    await expect(label).toHaveText(thisWeek ?? '')
    const habit = todayColumn(page)
      .getByRole('group', { name: 'Habits' })
      .getByRole('button')
      .first()
    const before = await habit.getAttribute('aria-pressed')
    await habit.click()
    await expect(habit).toHaveAttribute('aria-pressed', before === 'true' ? 'false' : 'true')
  })

  test('TC-WK-E03: reachable from the sidebar and Ctrl+K; the old week address redirects', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard')
    await page.locator('aside').getByRole('link', { name: 'Calendar', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard\/calendar$/)
    await expect(page.getByTestId('calendar-summary')).toContainText('habit check-ins')

    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
    await page.keyboard.press('Control+k')
    const search = page.getByRole('dialog', { name: 'Search' })
    await search.getByRole('combobox').fill('Calendar')
    await search.getByRole('option', { name: /^Calendar\b/ }).click()
    await expect(page).toHaveURL(/\/dashboard\/calendar$/)

    await page.goto('/dashboard/week')
    await expect(page).toHaveURL(/\/dashboard\/calendar\?view=week$/)
    await expect(page.getByRole('tab', { name: 'Week' })).toHaveAttribute('aria-selected', 'true')
  })

  test('TC-WK-E04: month view; a day opens the day view; Back returns to the month', async ({
    page,
  }) => {
    await page.goto('/dashboard/calendar')
    await page.getByRole('tab', { name: 'Month' }).click()
    await expect(page).toHaveURL(/view=month/)
    const days = page.getByRole('list', { name: 'Days' }).getByRole('button')
    // Whole weeks: 28 to 42 cells.
    expect((await days.count()) % 7).toBe(0)
    // The URL changes before the month view renders; read the title once it names a month.
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(/^[A-Z][a-z]+ \d{4}$/)
    const monthTitle = await page.getByRole('heading', { level: 2 }).textContent()

    const today = page.getByRole('button', { name: /, today: / })
    await expect(today).toHaveCount(1)
    await today.click()
    await expect(page).toHaveURL(/view=day/)
    await expect(page.getByRole('tab', { name: 'Day' })).toHaveAttribute('aria-selected', 'true')
    await expect(todayColumn(page)).toBeVisible()
    // The month cell is gone; focus moved to the panel, not back to the top of the page.
    await expect(page.getByRole('tabpanel')).toBeFocused()

    await page.goBack()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(monthTitle ?? '')

    await page.getByRole('button', { name: 'Next month' }).click()
    await expect(page.getByRole('heading', { level: 2 })).not.toHaveText(monthTitle ?? '')
    // Next month's grid can still show this week's padding days (late in a month), so check
    // that Today is offered rather than that today's cell is gone.
    await expect(page.getByRole('button', { name: 'Today', exact: true })).toBeEnabled()
    await page.getByRole('button', { name: 'Today', exact: true }).click()
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(monthTitle ?? '')
    await expect(page.getByRole('tabpanel')).toBeFocused()
  })

  test('TC-WK-E05: day view steps one day; a bad date in the address falls back to today', async ({
    page,
  }) => {
    await page.goto('/dashboard/calendar?view=day&date=2026-02-30')
    await expect(todayColumn(page)).toBeVisible()
    await page.getByRole('button', { name: 'Next day' }).click()
    await expect(todayColumn(page)).toHaveCount(0)
    await page.getByRole('button', { name: 'Previous day' }).click()
    await expect(todayColumn(page)).toBeVisible()
  })
})

test.describe('Calendar quick-add Undo', () => {
  test('TC-WK-E06: Undo removes an untouched new task, but not one ticked since', async ({
    page,
  }) => {
    await page.goto('/dashboard/calendar')
    const day = todayColumn(page)
    const field = day.getByRole('textbox', { name: /^Add a task for / })

    await field.fill('Untouched task')
    await field.press('Enter')
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(day.getByRole('checkbox', { name: 'Done: Untouched task' })).toHaveCount(0)

    await field.fill('Ticked task')
    await field.press('Enter')
    const addedToast = page
      .getByRole('status')
      .locator(':scope > div')
      .filter({ hasText: 'Added Ticked task' })
    await expect(addedToast).toBeVisible()
    await day.getByRole('checkbox', { name: 'Done: Ticked task' }).check()
    await addedToast.getByRole('button', { name: 'Undo' }).click()
    // The tick came after the add, so the add's Undo leaves the task alone.
    await expect(day.getByRole('checkbox', { name: 'Done: Ticked task' })).toBeChecked()
  })
})

test('TC-WK-E07: a job follow-up and a meal written in their own pages show by day, week and month', async ({
  page,
}) => {
  // Five pages, one after the other.
  test.setTimeout(60_000)
  // Only what this test writes: the example data has follow-ups and meals of its own.
  await page.addInitScript(() => {
    for (const list of ['jobs', 'meals'])
      if (!localStorage.getItem(`lifeos-demo-${list}-v1`))
        localStorage.setItem(`lifeos-demo-${list}-v1`, '[]')
  })
  await page.goto('/dashboard/jobs')
  const today = await page.evaluate(() => new Date().toLocaleDateString('sv'))
  await page.getByRole('button', { name: 'Add Application' }).first().click()
  const job = page.getByRole('dialog', { name: 'Log Application' })
  await job.getByLabel('Company').fill('Made-up Bakery')
  await job.getByLabel('Role').fill('Baker')
  await job.getByLabel('Follow-up Date').fill(today)
  await job.getByLabel('Role').press('Enter')
  await expect(job).toBeHidden()

  await page.goto('/dashboard/food')
  await page.getByRole('button', { name: 'Log a meal' }).first().click()
  const meal = page.getByRole('dialog', { name: 'Log a meal' })
  await meal.getByLabel('What you ate').fill('Made-up soup')
  await meal.getByRole('button', { name: 'Log meal' }).click()
  await expect(meal).toBeHidden()

  for (const view of ['day', 'week']) {
    await page.goto(`/dashboard/calendar?view=${view}`)
    const day = todayColumn(page)
    await expect(day.getByRole('list', { name: 'Job follow-ups' })).toContainText('Made-up Bakery')
    await expect(day.getByRole('list', { name: 'Meals' })).toContainText('Made-up soup')
    await expect(page.getByTestId('calendar-summary')).toContainText('1 follow-up')
    await expect(page.getByTestId('calendar-summary')).toContainText('1 meal logged')
  }
  await page.goto('/dashboard/calendar?view=month')
  await expect(page.getByRole('button', { name: /, today: .*1 follow-up.*1 meal/ })).toHaveCount(1)
})
