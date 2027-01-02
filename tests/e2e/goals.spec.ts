import { test, expect, type Locator, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// LIFE-GOALS-001. Synthetic data only.
async function seed(page: Page) {
  await page.addInitScript(() => {
    if (localStorage.getItem('goals-test-seeded')) return
    const now = new Date().toISOString()
    const task = (id: string, title: string) => ({
      id,
      title,
      status: 'todo',
      priority: 'medium',
      category: 'general',
      createdAt: now,
      updatedAt: now,
    })
    localStorage.setItem(
      'lifeos-demo-tasks-v1',
      JSON.stringify([task('t1', 'First step'), task('t2', 'Second step')])
    )
    localStorage.setItem('goals-test-seeded', '1')
  })
}

const titleField = (scope: Page | Locator) => scope.getByRole('textbox', { name: /^Goal/ })
const undoIn = (page: Page, text: string) =>
  page.getByRole('status').filter({ hasText: text }).getByRole('button', { name: 'Undo' }).last()

async function addGoal(page: Page, title: string) {
  await page.goto('/dashboard/goals')
  await page.getByRole('button', { name: 'Add Goal' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'Add Goal' })
  await titleField(dialog).fill(title)
  await dialog.getByLabel('First step').check()
  await dialog.getByLabel('Second step').check()
  await dialog.getByRole('button', { name: 'Add Goal' }).click()
  await expect(dialog).toBeHidden()
}

test.describe('Goals (LIFE-GOALS-001)', () => {
  test.beforeEach(({ page }) => seed(page))

  test('TC-GOAL-E01: starts empty, and a goal needs a title', async ({ page }) => {
    await page.goto('/dashboard/goals')
    await expect(page.getByText('No goals yet')).toBeVisible()
    await page.getByRole('button', { name: 'Add Goal' }).click()
    const dialog = page.getByRole('dialog', { name: 'Add Goal' })
    await dialog.getByRole('button', { name: 'Add Goal' }).click()
    await expect(dialog.getByText('Goal is required.')).toBeVisible()
    await expect(titleField(dialog)).toBeFocused()
  })

  test('TC-GOAL-E02: progress follows a linked task and survives a reload', async ({ page }) => {
    await addGoal(page, 'Ship version one')
    await expect(page.getByText('0 of 2 done')).toBeVisible()
    // Finish the task the way a person would, on the Tasks page.
    await page.goto('/dashboard/tasks?open=t1')
    await page.getByLabel('Status', { exact: true }).last().selectOption('done')
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await page.goto('/dashboard/goals')
    await expect(page.getByText('1 of 2 done')).toBeVisible()
    await expect(
      page.getByRole('progressbar', { name: 'Progress on Ship version one' })
    ).toHaveAttribute('aria-valuenow', '50')
  })

  test('TC-GOAL-E13: progress follows a linked project', async ({ page }) => {
    await page.goto('/dashboard/projects')
    await page.getByRole('button', { name: 'Add Project' }).first().click()
    const project = page.getByRole('dialog', { name: 'Add Project' })
    await project.getByLabel('Project Name').fill('Made-up garden')
    await project.getByRole('button', { name: 'Add Project' }).click()
    await expect(project).toBeHidden()

    await page.goto('/dashboard/goals')
    await page.getByRole('button', { name: 'Add Goal' }).first().click()
    const goal = page.getByRole('dialog', { name: 'Add Goal' })
    await titleField(goal).fill('Grow food')
    await goal.getByLabel('Made-up garden').check()
    await goal.getByRole('button', { name: 'Add Goal' }).click()
    await expect(page.getByText('0 of 1 done')).toBeVisible()

    await page.goto('/dashboard/projects')
    await page.getByText('Made-up garden').first().click()
    // The list has a filter called Status as well, so wait for the panel.
    await expect(page.getByRole('button', { name: 'Save Changes' })).toBeVisible()
    await page.getByLabel('Status', { exact: true }).last().selectOption('complete')
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await page.goto('/dashboard/goals')
    await expect(page.getByText('1 of 1 done')).toBeVisible()
    await expect(page.getByRole('progressbar', { name: 'Progress on Grow food' })).toHaveAttribute(
      'aria-valuenow',
      '100'
    )
  })

  test('TC-GOAL-E03: edit in the side panel, then undo', async ({ page }) => {
    await addGoal(page, 'Old name')
    await page.getByRole('button', { name: 'Edit Old name' }).click()
    await titleField(page).fill('New name')
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByRole('button', { name: 'Edit New name' })).toHaveCount(1)
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(page.getByRole('button', { name: 'Edit Old name' })).toHaveCount(1)
  })

  test('TC-GOAL-E04: delete asks first and can be undone', async ({ page }) => {
    await addGoal(page, 'Temporary')
    await page.getByRole('button', { name: 'Delete Temporary' }).click()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByText('No goals yet')).toBeVisible()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(page.getByRole('button', { name: 'Edit Temporary' })).toBeVisible()
  })

  test('TC-GOAL-E05: the list and the form have no axe violations', async ({ page }) => {
    await addGoal(page, 'Accessible goal')
    const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([])
    await page.getByRole('button', { name: 'Edit Accessible goal' }).click()
    await expect(titleField(page)).toBeVisible()
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([])
  })

  test('TC-GOAL-E06: a late Undo never clears what is being typed in another goal', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'On phones the panel covers the list, so goals cannot be switched directly')
    await page.setViewportSize({ width: 1280, height: 900 })
    await addGoal(page, 'Goal one')
    await addGoal(page, 'Goal two')
    await page.getByRole('button', { name: 'Edit Goal one' }).click()
    await titleField(page).fill('Goal one b')
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await page.getByRole('button', { name: 'Edit Goal two' }).click()
    await expect(titleField(page)).toHaveValue('Goal two')
    await titleField(page).fill('Still typing')
    await undoIn(page, 'Changes saved').click()
    await expect(page.getByRole('button', { name: 'Edit Goal one', exact: true })).toBeVisible()
    await expect(titleField(page)).toHaveValue('Still typing')
  })

  test('TC-GOAL-E07: saving keeps a link added in another tab, and a refused Undo says so', async ({
    page,
    context,
  }) => {
    await addGoal(page, 'Shared goal')
    await page.getByRole('button', { name: 'Edit Shared goal' }).click()
    await page.getByLabel('Second step').uncheck()
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByText('0 of 1 done')).toHaveCount(1)

    // Hovering pauses the message, so its Undo is still there however long the other tab takes.
    await page
      .getByRole('status')
      .filter({ hasText: 'Changes saved' })
      .getByText('Changes saved')
      .hover()
    const other = await context.newPage()
    await other.goto('/dashboard/goals')
    await other.getByRole('button', { name: 'Edit Shared goal' }).click()
    await other.getByLabel('Second step').check()
    await other.getByRole('button', { name: 'Save Changes' }).click()
    await expect(other.getByText('0 of 2 done')).toHaveCount(1)

    await undoIn(page, 'Changes saved').click()
    await expect(page.getByText('Not undone')).toBeVisible()
    await titleField(page).fill('Renamed goal')
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByRole('button', { name: 'Edit Renamed goal' })).toHaveCount(1)
    await expect(page.getByText('0 of 2 done')).toHaveCount(1)
  })

  test('TC-GOAL-E11: links edited in two tabs are both kept, and the form shows them', async ({
    page,
    context,
  }) => {
    await addGoal(page, 'Two tabs')
    await page.getByRole('button', { name: 'Edit Two tabs' }).click()
    const other = await context.newPage()
    await other.goto('/dashboard/goals')
    await other.getByRole('button', { name: 'Edit Two tabs' }).click()
    await other.getByLabel('First step').uncheck()
    await other.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByText('0 of 1 done')).toHaveCount(1)
    // This form still shows both links. Removing the other one must not bring the first back.
    await page.getByLabel('Second step').uncheck()
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByText('Link tasks or projects to see progress.')).toHaveCount(1)
    await expect(page.getByLabel('First step')).not.toBeChecked()
  })

  test('TC-GOAL-E12: a saved value can be changed back to the original', async ({ page }) => {
    await addGoal(page, 'Original')
    await page.getByRole('button', { name: 'Edit Original' }).click()
    for (const name of ['Changed', 'Original']) {
      await titleField(page).fill(name)
      await page.getByRole('button', { name: 'Save Changes' }).click()
      await expect(page.getByRole('button', { name: `Edit ${name}` })).toHaveCount(1)
    }
    // Unticking and ticking a link again is not a change either.
    await page.getByLabel('First step').uncheck()
    await page.getByLabel('First step').check()
    await page.getByRole('button', { name: 'Save Changes' }).click()
    await expect(page.getByText('No changes to save')).toBeVisible()
  })

  test('TC-GOAL-E08: focus is kept after the first add and after a delete', async ({ page }) => {
    await addGoal(page, 'Focus goal')
    await expect(page.getByRole('button', { name: 'Add Goal' })).toBeFocused()
    await page.getByRole('button', { name: 'Delete Focus goal' }).click()
    await page.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByRole('button', { name: 'Add Goal' })).toBeFocused()
  })

  test('TC-GOAL-E09: an unknown goal address says so; an odd year is refused', async ({ page }) => {
    await page.goto('/dashboard/goals?open=missing')
    await expect(page.getByText('This item no longer exists.')).toBeVisible()
    await page.goto('/dashboard/goals')
    await page.getByRole('button', { name: 'Add Goal' }).click()
    const dialog = page.getByRole('dialog', { name: 'Add Goal' })
    await titleField(dialog).fill('Dated goal')
    await dialog.getByLabel('Target date').fill('0026-01-01')
    await dialog.getByRole('button', { name: 'Add Goal' }).click()
    await expect(dialog.getByText('Use a year from 1900 to 9999.')).toBeVisible()
    await expect(dialog.getByLabel('Target date')).toBeFocused()
  })

  test('TC-GOAL-E10: restoring an older backup names Goals before anything is replaced', async ({
    page,
  }) => {
    await addGoal(page, 'Keep me')
    await page.goto('/dashboard/settings')
    await page.getByTestId('backup-file').setInputFiles({
      name: 'older.json',
      mimeType: 'application/json',
      buffer: Buffer.from(JSON.stringify({ app: 'lifeos', version: 1, data: { tasks: [] } })),
    })
    const dialog = page.getByRole('alertdialog')
    await expect(dialog.getByText(/missing: .*Goals/)).toBeVisible()
    await dialog.getByRole('button', { name: 'Cancel' }).click()
    await page.goto('/dashboard/goals')
    await expect(page.getByRole('button', { name: 'Edit Keep me' })).toBeVisible()
  })
})
