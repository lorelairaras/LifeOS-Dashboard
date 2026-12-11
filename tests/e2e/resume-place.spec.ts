import { test, expect } from '@playwright/test'

// LIFE-RESUME-001: open where you left off, and keep scroll position per page. Synthetic data.
test.describe('Return to your place', () => {
  test('TC-RESUME-E01: by default LifeOS opens on Home', async ({ page }) => {
    await page.goto('/dashboard/budget')
    await expect(page.getByRole('heading', { level: 1, name: /Budget/ })).toBeVisible()
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test('TC-RESUME-E02: "Where I left off" reopens the last page; Home still works', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/dashboard/settings')
    const group = page.getByRole('radiogroup', { name: 'When LifeOS opens' })
    await group.getByRole('radio', { name: /Where I left off/ }).click()
    await expect(group.getByRole('radio', { name: /Where I left off/ })).toHaveAttribute(
      'aria-checked',
      'true'
    )
    await page.goto('/dashboard/jobs')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    // A new visit to Home goes to the last page.
    await page.goto('/dashboard')
    await expect(page).toHaveURL(/\/dashboard\/jobs$/)

    // Choosing Home inside the visit stays on Home.
    test.skip(isMobile, 'The sidebar is a drawer on phones; the desktop run covers this.')
    await page.getByRole('link', { name: 'Home', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard$/)
    await page.waitForTimeout(300)
    await expect(page).toHaveURL(/\/dashboard$/)
  })

  test('TC-RESUME-E03: Back returns to the same scroll position', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.goto('/dashboard/settings')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const before = await page.evaluate(() => window.scrollY)

    await page.goto('/dashboard/tasks') // leave the page
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    await page.goBack()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // Within 2 px: browsers round fractional scroll positions differently.
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
      .toBeLessThanOrEqual(2)
  })

  test('TC-RESUME-E04: Back inside the app returns to the same scroll position', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'The sidebar is a drawer on phones; E03 covers Back on phones.')
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.goto('/dashboard/settings')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(() => window.scrollTo(0, 600))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const before = await page.evaluate(() => window.scrollY)
    await page.getByRole('link', { name: 'Tasks', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    // A link opens the new page at the top.
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await page.goBack()
    // Within 2 px: browsers round fractional scroll positions differently.
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
      .toBeLessThanOrEqual(2)
  })
})
