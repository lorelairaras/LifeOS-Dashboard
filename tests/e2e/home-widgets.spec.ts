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
    await expect
      .poll(() => headingOrder(page))
      .toEqual(['Recent tasks', 'Recent prompts', 'Active projects', 'Quick actions'])
    await page.getByRole('button', { name: 'Customize home' }).click()
    const down = page.getByRole('button', { name: 'Move Recent tasks down' })
    await down.focus()
    await page.keyboard.press('Enter')
    await expect
      .poll(() => headingOrder(page))
      .toEqual(['Recent prompts', 'Recent tasks', 'Active projects', 'Quick actions'])
    // Focus stays on the same button after the block moves, and the change is announced.
    await expect(down).toBeFocused()
    await expect(
      page.getByRole('status').filter({ hasText: 'Recent tasks moved down, 4 of 6.' })
    ).toHaveCount(1)

    await page.getByRole('button', { name: 'Done' }).click()
    await page.reload()
    await expect(page.getByRole('heading', { name: 'Quick actions' })).toBeVisible()
    await expect
      .poll(() => headingOrder(page))
      .toEqual(['Recent prompts', 'Recent tasks', 'Active projects', 'Quick actions'])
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
    // The Reset button is gone; focus continues from Done.
    await expect(page.getByRole('button', { name: 'Done' })).toBeFocused()
    await expect(page.getByRole('progressbar', { name: 'Momentum score' })).toBeVisible()
    await expect
      .poll(() => headingOrder(page))
      .toEqual(['Recent tasks', 'Recent prompts', 'Active projects', 'Quick actions'])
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

  test('TC-HOME-E05: a repeated move is announced again; a lone narrow block fills the row', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Two columns are a wide-screen layout.')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Customize home' }).click()
    const status = page.getByRole('status').filter({ hasText: /moved|hidden|shown/ })
    await page.getByRole('button', { name: 'Move Recent tasks down' }).click()
    await expect(status).toHaveText('Recent tasks moved down, 4 of 6.')
    await page.getByRole('button', { name: 'Move Recent tasks down' }).click()
    await expect(status).toHaveText('Recent tasks moved down, 5 of 6.')

    // A wide block moves too.
    await page.getByRole('button', { name: 'Move Summary numbers up' }).click()
    await expect(status).toHaveText('Summary numbers moved up, 1 of 6.')

    // Hide one of the four narrow blocks: the narrow block left without a partner fills the row.
    await page.getByRole('button', { name: 'Hide Recent prompts' }).click()
    await page.getByRole('button', { name: 'Done' }).click()
    const widthOf = (name: string) =>
      page
        .getByRole('heading', { name, exact: true })
        .evaluate((h) => h.closest('section')!.parentElement!.getBoundingClientRect().width)
    const full = await page
      .locator('main h1')
      .evaluate((h) => h.closest('div.mx-auto')!.getBoundingClientRect().width)
    const widths = [
      await widthOf('Active projects'),
      await widthOf('Recent tasks'),
      await widthOf('Quick actions'),
    ]
    // Three narrow blocks: two share a row, the last one fills its row.
    expect(widths[0]).toBeLessThan(full * 0.6)
    expect(widths[1]).toBeLessThan(full * 0.6)
    expect(widths[2]).toBeGreaterThan(full * 0.9)
  })
})
