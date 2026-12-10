import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-VIEWS-E — List view and saved filters (LIFE-VIEWS-001). Synthetic example data only.
// Demo dates are relative to today, so the groups below hold on any day.
// ============================================================

const group = (page: Page, name: RegExp) => page.getByRole('list', { name })
const toastUndo = (page: Page, text: string) =>
  page
    .getByRole('status')
    .locator(':scope > div')
    .filter({ hasText: text })
    .getByRole('button', { name: 'Undo', exact: true })

test.describe('List view and saved filters', () => {
  test('TC-VIEWS-E01: tasks list groups by due date, filters narrow it, and both are remembered', async ({
    page,
  }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('tab', { name: 'List' }).click()

    const list = page.getByTestId('task-list-view')
    await expect(list).toBeVisible()
    // Not done and dated yesterday: overdue. Done with a past date: never overdue.
    await expect(
      group(page, /^Overdue/).getByRole('button', {
        name: 'Review and update CV for senior roles',
        exact: true,
      })
    ).toBeVisible()
    await expect(
      group(page, /^Done, earlier/).getByRole('button', {
        name: 'Write three new frontend prompts',
        exact: true,
      })
    ).toBeVisible()
    await expect(
      group(page, /^Today/).getByRole('button', {
        name: 'Refactor Budget page filters',
        exact: true,
      })
    ).toBeVisible()
    await expect(
      group(page, /^No date/).getByRole('button', {
        name: 'Draft weekly review notes',
        exact: true,
      })
    ).toBeVisible()

    // A line opens the record in the side panel.
    await list.getByRole('button', { name: 'Refactor Budget page filters', exact: true }).click()
    await expect(page).toHaveURL(/open=/)
    await page.getByRole('button', { name: 'Close panel', exact: true }).click()

    // Filters: search, category, priority.
    await page.getByLabel('Category', { exact: true }).selectOption('work')
    await expect(
      list.getByRole('button', { name: 'Refactor Budget page filters', exact: true })
    ).toBeVisible()
    await expect(
      list.getByRole('button', { name: 'Draft weekly review notes', exact: true })
    ).toHaveCount(0)
    await page.getByRole('searchbox', { name: 'Search tasks' }).fill('DEPLOY')
    await expect(list.getByRole('button', { name: /^Deploy preview/ })).toBeVisible()
    await expect(
      list.getByRole('button', { name: 'Refactor Budget page filters', exact: true })
    ).toHaveCount(0)

    // Remembered after a reload.
    await page.reload()
    await expect(page.getByRole('tab', { name: 'List' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('searchbox', { name: 'Search tasks' })).toHaveValue('DEPLOY')
    await expect(page.getByLabel('Category', { exact: true })).toHaveValue('work')

    // No match, then Clear filters.
    await page.getByRole('searchbox', { name: 'Search tasks' }).fill('zzz no such task')
    await expect(page.getByText('No tasks match these filters.')).toBeVisible()
    await page.getByRole('button', { name: 'Clear filters', exact: true }).click()
    await expect(page.getByRole('searchbox', { name: 'Search tasks' })).toHaveValue('')
    await expect(page.getByLabel('Category', { exact: true })).toHaveValue('all')
    await expect(
      list.getByRole('button', { name: 'Draft weekly review notes', exact: true })
    ).toBeVisible()
  })

  test('TC-VIEWS-E02: save, apply, refuse a duplicate name, delete and undo a saved view', async ({
    page,
  }) => {
    await page.goto('/dashboard/tasks')
    const saved = page.getByRole('group', { name: 'Saved views' })

    await page.getByRole('tab', { name: 'List' }).click()
    await page.getByLabel('Priority', { exact: true }).selectOption('high')
    await saved.getByRole('button', { name: 'Save view', exact: true }).click()
    await saved.getByLabel('Name for this view').fill('  Urgent work  ')
    await saved.getByRole('button', { name: 'Save', exact: true }).click()
    const urgent = saved.getByRole('button', { name: 'Urgent work', exact: true })
    await expect(urgent).toHaveAttribute('aria-pressed', 'true')

    // Same name again (different case): refused with a message.
    await saved.getByRole('button', { name: 'Save view', exact: true }).click()
    await saved.getByLabel('Name for this view').fill('urgent WORK')
    await saved.getByRole('button', { name: 'Save', exact: true }).click()
    await expect(saved.getByRole('alert')).toHaveText('A view with this name already exists.')
    await saved.getByLabel('Name for this view').press('Escape')

    // Change things, then one click brings the saved view back.
    await page.getByRole('tab', { name: 'Table' }).click()
    await page.getByLabel('Priority', { exact: true }).selectOption('all')
    await expect(urgent).toHaveAttribute('aria-pressed', 'false')
    await urgent.click()
    await expect(page.getByRole('tab', { name: 'List' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByLabel('Priority', { exact: true })).toHaveValue('high')
    await expect(urgent).toHaveAttribute('aria-pressed', 'true')

    // Kept after a reload.
    await page.reload()
    await expect(saved.getByRole('button', { name: 'Urgent work', exact: true })).toBeVisible()

    // Delete, then Undo.
    await saved.getByRole('button', { name: 'Delete view: Urgent work', exact: true }).click()
    await expect(saved.getByRole('button', { name: 'Urgent work', exact: true })).toHaveCount(0)
    await toastUndo(page, 'View deleted: Urgent work').click()
    await expect(saved.getByRole('button', { name: 'Urgent work', exact: true })).toBeVisible()
  })

  test('TC-VIEWS-E03: job tracker and projects have the list view, search and status filter', async ({
    page,
  }) => {
    await page.goto('/dashboard/jobs')
    await page.getByRole('tab', { name: 'List' }).click()
    const jobs = page.getByTestId('job-list-view')
    await expect(
      group(page, /^Interviewing/).getByRole('button', { name: /Prism Studio/ })
    ).toBeVisible()
    await page.getByRole('searchbox', { name: 'Search applications' }).fill('frontend')
    await expect(jobs.getByRole('button', { name: /Obsidian Labs/ })).toBeVisible()
    await expect(jobs.getByRole('button', { name: /Prism Studio/ })).toHaveCount(0)
    await page.getByLabel('Status', { exact: true }).selectOption('offer')
    await expect(jobs.getByRole('button', { name: /Lumen Systems/ })).toBeVisible()
    await expect(jobs.getByRole('button', { name: /Obsidian Labs/ })).toHaveCount(0)
    // Board groups by status, so it hides the status filter.
    await page.getByRole('tab', { name: 'Board' }).click()
    await expect(page.getByLabel('Status', { exact: true })).toHaveCount(0)

    await page.goto('/dashboard/projects')
    await page.getByRole('tab', { name: 'List' }).click()
    const projects = page.getByTestId('project-list-view')
    await expect(
      group(page, /^Complete/).getByRole('button', { name: 'Prompt Optimiser CLI', exact: true })
    ).toBeVisible()
    await page.getByLabel('Status', { exact: true }).selectOption('idea')
    await expect(
      projects.getByRole('button', { name: 'Internal BA Toolkit', exact: true })
    ).toBeVisible()
    await expect(
      projects.getByRole('button', { name: 'Prompt Optimiser CLI', exact: true })
    ).toHaveCount(0)
    await projects.getByRole('button', { name: 'Internal BA Toolkit', exact: true }).click()
    await expect(page).toHaveURL(/open=/)
  })

  test('TC-VIEWS-E04: damaged stored preferences do not break the page', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page.evaluate(() => {
      localStorage.setItem('lifeos-view-tasks', 'calendar')
      localStorage.setItem('lifeos-filters-tasks', '{"status":"archived","q":42')
      localStorage.setItem('lifeos-saved-views-tasks', '[{"id":"x","name":"","view":"list"}, 7]')
    })
    await page.reload()
    await expect(page.getByRole('tab', { name: 'Table' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByLabel('Status', { exact: true })).toHaveValue('all')
    await expect(
      page
        .getByRole('group', { name: 'Saved views' })
        .getByRole('button', { name: 'Save view', exact: true })
    ).toBeVisible()
    await expect(page.getByTestId('task-list')).toBeVisible()
  })
})
