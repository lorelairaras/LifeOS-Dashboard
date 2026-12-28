import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-TABS-E — The same record edited in two tabs (AUD-01). Synthetic example data only.
// ============================================================

const save = (page: Page) => page.getByRole('button', { name: 'Save Changes' }).click()

const cases = [
  {
    id: 'TC-TABS-E01',
    path: '/dashboard/tasks?open=demo-task-1',
    mine: 'Title',
    theirs: 'Notes',
  },
  {
    id: 'TC-TABS-E02',
    path: '/dashboard/jobs?open=demo-job-1',
    mine: 'Role',
    theirs: 'Location',
  },
  {
    id: 'TC-TABS-E03',
    path: '/dashboard/projects?open=demo-proj-1',
    mine: 'Project Name',
    theirs: 'Key Features',
  },
]

test.describe('Two tabs', () => {
  for (const c of cases) {
    test(`${c.id}: a save keeps what another tab changed, and Undo reverts only this edit`, async ({
      page,
      context,
    }) => {
      const field = (p: Page, label: string) => p.getByRole('dialog').getByLabel(label)
      await page.goto(c.path)
      const original = await field(page, c.mine).inputValue()
      const other = await context.newPage()
      await other.goto(c.path)

      await field(other, c.theirs).fill('Changed in the other tab')
      await save(other)
      await expect(other.getByText('Changes saved')).toBeVisible()

      // This form was open before that save, so it still shows the old value.
      await field(page, c.mine).fill('Changed here')
      await save(page)
      await expect(field(page, c.theirs)).toHaveValue('Changed in the other tab')

      await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
      await expect(field(page, c.mine)).toHaveValue(original)

      await page.reload()
      await expect(field(page, c.mine)).toHaveValue(original)
      await expect(field(page, c.theirs)).toHaveValue('Changed in the other tab')
    })
  }

  test('TC-TABS-E04: saving without an edit writes nothing', async ({ page }) => {
    const stored = () => page.evaluate(() => localStorage.getItem('lifeos-demo-projects-v1'))
    await page.goto('/dashboard/projects?open=demo-proj-1')
    await expect(page.getByRole('dialog').getByLabel('Project Name')).toBeVisible()
    const before = await stored()
    await save(page)
    await expect(page.getByText('No changes to save')).toBeVisible()
    expect(await stored()).toBe(before)
  })
})
