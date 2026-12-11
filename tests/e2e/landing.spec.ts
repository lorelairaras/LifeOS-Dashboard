import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// LIFE-LANDING-001: landing page changes (research section 9). Sample data only.
test.describe('Landing page', () => {
  test('TC-LAND-E01: the views demo keeps one set of records across board, table and list', async ({
    page,
  }) => {
    await page.goto('/')
    const demo = page.getByRole('group', { name: 'My current work' })
    await demo.scrollIntoViewIfNeeded()
    await expect(demo.getByText('1 of 4 done')).toBeVisible()
    await expect(demo.getByRole('button', { name: 'Board' })).toHaveAttribute(
      'aria-pressed',
      'true'
    )

    // Change a status on the board.
    await demo.getByLabel('Status of Practice SQL joins').selectOption('done')
    await expect(demo.getByText('2 of 4 done')).toBeVisible()
    await expect(demo.getByRole('group', { name: 'Done · 2' })).toContainText('Practice SQL joins')

    // The table shows the same change, and a change there shows in the list.
    await demo.getByRole('button', { name: 'Table' }).click()
    await expect(demo.getByRole('table')).toBeVisible()
    await expect(demo.getByLabel('Status of Practice SQL joins')).toHaveValue('done')
    await demo.getByLabel('Status of Research product discovery').selectOption('in_progress')

    await demo.getByRole('button', { name: 'List' }).click()
    await expect(demo.getByLabel('Status of Research product discovery')).toHaveValue('in_progress')
    await expect(demo.getByText('2 of 4 done')).toBeVisible()
  })

  test('TC-LAND-E02: the views demo works with the keyboard', async ({ page }) => {
    await page.goto('/')
    const demo = page.getByRole('group', { name: 'My current work' })
    const table = demo.getByRole('button', { name: 'Table' })
    await table.focus()
    await page.keyboard.press('Enter')
    await expect(table).toHaveAttribute('aria-pressed', 'true')
    const sel = demo.getByLabel('Status of Write project brief')
    await sel.focus()
    await sel.selectOption('planned') // the native control, as a keyboard user would set it
    await expect(demo.getByText('0 of 4 done')).toBeVisible()
  })

  test('TC-LAND-E05: on the board, focus stays on a card status after it moves column', async ({
    page,
  }) => {
    await page.goto('/')
    const demo = page.getByRole('group', { name: 'My current work' })
    const sel = demo.getByLabel('Status of Research product discovery')
    await sel.focus()
    await sel.selectOption('in_progress')
    await expect(demo.getByRole('group', { name: 'In progress · 3' })).toContainText(
      'Research product discovery'
    )
    await expect(sel).toBeFocused()
    await sel.selectOption('done')
    await expect(sel).toBeFocused()
    await expect(demo.getByText('2 of 4 done')).toBeVisible()
  })

  test('TC-LAND-E03: modules are plain links; the case study lists how it was made', async ({
    page,
  }) => {
    await page.goto('/')
    const modules = page.getByRole('list', { name: 'LifeOS modules' }).getByRole('link')
    await expect(modules).toHaveCount(7)
    // Every summary is visible without hovering.
    for (const text of await modules.allInnerTexts())
      expect(text.split('\n').length).toBeGreaterThan(1)

    const steps = page.getByRole('list', { name: 'How it was made' }).getByRole('listitem')
    await expect(steps).toHaveCount(4)
    await expect(steps.first()).toContainText('Discovery')
    await expect(steps.last()).toContainText('Iteration')
  })

  test('TC-LAND-E04: changed sections pass an automated accessibility check; phones do not scroll sideways', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/')
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
    for (const view of ['Board', 'Table', 'List']) {
      await page
        .getByRole('group', { name: 'My current work' })
        .getByRole('button', { name: view })
        .click()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .include('#what')
        .include('#case-studies')
        .include('#contact')
        .analyze()
      expect(results.violations.map((v) => `${view} ${v.id}: ${v.nodes.length}`)).toEqual([])
    }
  })
})
