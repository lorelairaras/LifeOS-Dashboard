import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// LIFE-HOME-001 (UX-13): rearrange and hide the blocks on Home. Synthetic data only.
const headingOrder = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll('main h2')]
      .map((h) => h.textContent?.trim() ?? '')
      .filter((t) =>
        ['Recent tasks', 'Recent prompts', 'Active projects', 'Quick actions'].includes(t)
      )
  )

test.describe('Home layout', () => {
  test('TC-HOME-E01: move a block with the keyboard; the order is kept after a reload', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { name: 'Quick actions' })).toBeVisible()
    expect(await headingOrder(page)).toEqual([
      'Recent tasks',
      'Recent prompts',
      'Active projects',
      'Quick actions',
    ])
    await page.getByRole('button', { name: 'Customize home' }).click()
    const down = page.getByRole('button', { name: 'Move Recent tasks down' })
    await down.focus()
    await page.keyboard.press('Enter')
    expect(await headingOrder(page)).toEqual([
      'Recent prompts',
      'Recent tasks',
      'Active projects',
      'Quick actions',
    ])
    // Focus stays on the same button after the block moves, and the change is announced.
    await expect(down).toBeFocused()
    await expect(
      page.getByRole('status').filter({ hasText: 'Recent tasks moved down.' })
    ).toHaveCount(1)

    await page.getByRole('button', { name: 'Done' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Quick actions' })).toBeVisible()
    expect(await headingOrder(page)).toEqual([
      'Recent prompts',
      'Recent tasks',
      'Active projects',
      'Quick actions',
    ])
  })

  test('TC-HOME-E02: hide and show a block; reset restores the default', async ({ page }) => {
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Customize home' }).click()
    await page.getByRole('button', { name: 'Hide Summary numbers' }).click()
    await expect(page.getByRole('progressbar', { name: 'Momentum score' })).toHaveCount(0)
    const showBtn = page.getByRole('button', { name: 'Show Summary numbers' })
    await expect(showBtn).toBeFocused()

    await page.getByRole('button', { name: 'Done' }).click()
    await page.reload()
    await expect(page.getByRole('progressbar', { name: 'Momentum score' })).toHaveCount(0)

    await page.getByRole('button', { name: 'Customize home' }).click()
    await page.getByRole('button', { name: 'Move Quick actions up' }).click()
    await page.getByRole('button', { name: 'Reset layout' }).click()
    await expect(page.getByRole('progressbar', { name: 'Momentum score' })).toBeVisible()
    expect(await headingOrder(page)).toEqual([
      'Recent tasks',
      'Recent prompts',
      'Active projects',
      'Quick actions',
    ])
    await expect(page.getByRole('button', { name: 'Reset layout' })).toHaveCount(0)
  })

  test('TC-HOME-E03: the first block cannot move up; the last cannot move down', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Customize home' }).click()
    await expect(page.getByRole('button', { name: 'Move Weekly focus up' })).toBeDisabled()
    await expect(page.getByRole('button', { name: 'Move Quick actions down' })).toBeDisabled()
    // Moving to the top hands focus to the other direction.
    const up = page.getByRole('button', { name: 'Move Summary numbers up' })
    await up.click()
    await expect(page.getByRole('button', { name: 'Move Summary numbers down' })).toBeFocused()
  })

  test('TC-HOME-E04: edit mode passes an automated accessibility check and fits a phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 700 })
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Customize home' }).click()
    await page.getByRole('button', { name: 'Hide Recent prompts' }).click()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .include('main')
      .analyze()
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([])
  })
})
