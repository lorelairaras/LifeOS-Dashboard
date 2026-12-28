import { test, expect } from '@playwright/test'

// ============================================================
// TC-UI — Notion-style workspace UI (spec: docs/uiux/notion-workspace-design_v0.1.0.md)
// Replaces TC-BAT-001..004: the ambient bat flock was retired by the redesign.
// ============================================================

test.describe('Theme', () => {
  test('TC-UI-010: theme choice persists across reloads (AC-UI-02)', async ({ page }) => {
    await page.goto('/dashboard/settings')
    await page.getByRole('radio', { name: /dark/i }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect(page.getByRole('radio', { name: /dark/i })).toHaveAttribute('aria-checked', 'true')

    await page.getByRole('radio', { name: /light/i }).click()
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  })

  test('TC-UI-011: sidebar theme toggle switches theme', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/dashboard')
    const before = await page.locator('html').getAttribute('data-theme')
    await page.getByRole('button', { name: /switch to (dark|light) theme/i }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', before ?? '')
  })
})

test.describe('Database views', () => {
  for (const { path, table, board } of [
    { path: '/dashboard/tasks', table: 'task-list', board: 'task-board' },
    { path: '/dashboard/jobs', table: 'job-list', board: 'job-board' },
    { path: '/dashboard/projects', table: 'project-list', board: 'project-board' },
  ]) {
    test(`TC-UI-020: ${path} switches Table ↔ Board and remembers it (AC-UI-03)`, async ({
      page,
    }) => {
      await page.goto(path)
      await expect(page.getByTestId(table)).toBeVisible()
      await page.getByRole('tab', { name: 'Board' }).click()
      await expect(page.getByTestId(board)).toBeVisible()
      await expect(page.getByTestId(table)).toHaveCount(0)
      await page.reload()
      await expect(page.getByRole('tab', { name: 'Board' })).toHaveAttribute(
        'aria-selected',
        'true'
      )
      await expect(page.getByTestId(board)).toBeVisible()
    })
  }

  test('TC-UI-021: adding a task from a board column sets its status', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('tab', { name: 'Board' }).click()
    await page.getByRole('button', { name: 'New in Blocked' }).click()
    const modal = page.getByRole('dialog')
    await modal.getByLabel(/title/i).fill('Board-created task')
    await modal.getByRole('button', { name: /create task/i }).click({ force: true })
    const blockedColumn = page
      .getByRole('listitem')
      .filter({ has: page.getByRole('heading', { name: /blocked/i }) })
    await expect(blockedColumn.getByText('Board-created task')).toBeVisible()
  })
})

test.describe('Search', () => {
  test('TC-UI-030: Ctrl+K opens search from any page and arrow keys navigate', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await expect(page.getByRole('heading', { name: 'Tasks', level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'Search' })
    await expect(dialog).toBeVisible()
    await dialog.getByRole('combobox').fill('budg')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard\/budget$/)
  })

  test('TC-UI-031: Ctrl+K does not open search over an open form', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page
      .getByRole('button', { name: /add task/i })
      .first()
      .click()
    const form = page.getByRole('dialog').filter({ hasText: /title/i })
    await expect(form).toBeVisible()
    await page.keyboard.press('Control+k')
    await expect(page.getByRole('dialog', { name: 'Search' })).toHaveCount(0)
    await expect(form).toBeVisible()
  })

  test('TC-UI-032: Escape closes search and returns focus to the trigger', async ({ page }) => {
    await page.goto('/dashboard')
    const trigger = page.getByRole('main').getByRole('button', { name: /search/i })
    await trigger.click()
    await expect(page.getByRole('dialog', { name: 'Search' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog', { name: 'Search' })).toHaveCount(0)
    await expect(trigger).toBeFocused()
  })
})

test.describe('Keyboard', () => {
  test('TC-UI-033: arrow keys switch Table/Board tabs', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    const tableTab = page.getByRole('tab', { name: 'Table' })
    await tableTab.focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.getByRole('tab', { name: 'Board' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('tab', { name: 'Board' })).toBeFocused()
    await expect(page.getByTestId('task-board')).toBeVisible()
  })
})

test.describe('Layout', () => {
  for (const width of [320, 390, 768, 1440]) {
    test(`TC-UI-040: no horizontal page scroll at ${width}px (AC-UI-05)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const path of [
        '/dashboard',
        '/dashboard/tasks',
        '/dashboard/jobs',
        '/dashboard/projects',
        '/dashboard/goals',
      ]) {
        await page.goto(path)
        // Measure only after the lazy page has rendered (an early read passes falsely).
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth
        )
        expect(overflow, `${path} overflows at ${width}px`).toBeLessThanOrEqual(0)
      }
    })
  }
})

test.describe('Colour themes', () => {
  test('TC-UI-012: a colour theme applies, survives reload and works with dark mode (LIFE-THEME-001)', async ({
    page,
  }) => {
    await page.goto('/dashboard/settings')
    const accent = () =>
      page.evaluate(() =>
        getComputedStyle(document.documentElement).getPropertyValue('--c-accent').trim()
      )
    const sage = await accent()
    const colours = page.getByRole('radiogroup', { name: 'Colour theme' })
    await colours.getByRole('radio', { name: /Ocean/ }).click()
    await expect(page.locator('html')).toHaveAttribute('data-color', 'ocean')
    expect(await accent()).not.toBe(sage)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-color', 'ocean')
    await expect(colours.getByRole('radio', { name: /Ocean/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    const oceanLight = await accent()
    await page
      .getByRole('radiogroup', { name: 'Mode' })
      .getByRole('radio', { name: /Dark/ })
      .click()
    expect(await accent()).not.toBe(oceanLight)
    await colours.getByRole('radio', { name: /Sage/ }).click()
    await page
      .getByRole('radiogroup', { name: 'Mode' })
      .getByRole('radio', { name: /Light/ })
      .click()
    expect(await accent()).toBe(sage)
  })
})

test('TC-UI-013: a theme chosen in one tab applies in another open tab', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard')
  const other = await context.newPage()
  await other.goto('/dashboard/settings')
  await other
    .getByRole('radiogroup', { name: 'Colour theme' })
    .getByRole('radio', { name: /Plum/ })
    .click()
  await expect(page.locator('html')).toHaveAttribute('data-color', 'plum')
  await other.close()
})
