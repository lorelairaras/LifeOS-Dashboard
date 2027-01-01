import { test, expect, type Page } from '@playwright/test'

// LIFE-DENSITY-001 (UX-12). Synthetic data only.
const rootSize = (page: Page) =>
  page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize))

test.describe('Layout density', () => {
  test('TC-DENSITY-E01: each choice changes the workspace size and is kept after a reload', async ({
    page,
  }) => {
    await page.goto('/dashboard/settings')
    const base = await rootSize(page)
    const group = page.getByRole('radiogroup', { name: 'Density' })
    await expect(group.getByRole('radio', { name: /Comfortable/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )

    await group.getByRole('radio', { name: /Compact/ }).click()
    await expect.poll(() => rootSize(page)).toBeLessThan(base)
    await page.reload()
    await expect(page.locator('html')).toHaveAttribute('data-density', 'compact')
    expect(await rootSize(page)).toBeLessThan(base)

    await group.getByRole('radio', { name: /Spacious/ }).click()
    await expect.poll(() => rootSize(page)).toBeGreaterThan(base)

    await group.getByRole('radio', { name: /Comfortable/ }).click()
    await expect(page.locator('html')).not.toHaveAttribute('data-density', /.+/)
    await expect.poll(() => rootSize(page)).toBe(base)
  })

  test('TC-DENSITY-E02: the public pages are not affected', async ({ page }) => {
    await page.goto('/')
    const base = await rootSize(page)
    await page.evaluate(() => localStorage.setItem('lifeos-density', 'spacious'))
    await page.reload()
    await expect(page.locator('html')).not.toHaveAttribute('data-density', /.+/)
    await expect.poll(() => rootSize(page)).toBe(base)
    // A mistyped workspace address shows the public not-found page, without density.
    await page.goto('/dashboard/no-such-page')
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-density', /.+/)
    await expect.poll(() => rootSize(page)).toBe(base)
  })

  test('TC-DENSITY-E03: Spacious on a narrow phone does not scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.goto('/dashboard')
    await page.evaluate(() => localStorage.setItem('lifeos-density', 'spacious'))
    for (const path of [
      '/dashboard',
      '/dashboard/tasks',
      '/dashboard/budget',
      '/dashboard/settings',
    ]) {
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      await expect(page.locator('html')).toHaveAttribute('data-density', 'spacious')
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth
      )
      expect(overflow, path).toBeLessThanOrEqual(0)
    }
  })
})

test('TC-DENSITY-E04: the choice applies before the app starts (no jump in size)', async ({
  page,
}) => {
  await page.goto('/dashboard')
  await page.evaluate(() => localStorage.setItem('lifeos-density', 'compact'))
  // Stop the app itself from loading: only the early script in index.html can set density.
  // The first address is the development server's, the second that of the built site.
  await page.route(/\/src\/main\.tsx|\/assets\/[^/]+\.js/, (route) => route.abort())
  await page.goto('/dashboard/tasks')
  await expect(page.locator('#root')).toBeEmpty()
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact')
  await page.goto('/Dashboard/tasks') // addresses are not case-sensitive
  await expect(page.locator('html')).toHaveAttribute('data-density', 'compact')
  await page.goto('/')
  await expect(page.locator('html')).not.toHaveAttribute('data-density', /.+/)
})
