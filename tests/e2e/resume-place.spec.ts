import { test, expect, type Page } from '@playwright/test'

/** The browser reports a scroll a moment later. Leaving faster than that is not what a person does. */
const stored = (page: Page, top: number) =>
  expect
    .poll(() => page.evaluate(() => sessionStorage.getItem('lifeos-scroll') ?? ''))
    .toContain(`:${Math.round(top)}`)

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
    await page.evaluate(() => document.fonts.ready) // late fonts reflow the page
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const before = await page.evaluate(() => window.scrollY)
    await stored(page, before)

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
    await page.evaluate(() => document.fonts.ready) // late fonts reflow the page
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const before = await page.evaluate(() => window.scrollY)
    await stored(page, before)
    await page.getByRole('link', { name: 'Tasks', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    // A link opens the new page at the top.
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await page.goBack()
    // Within 2 px: browsers round fractional scroll positions differently.
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
      .toBeLessThanOrEqual(2)

    // A link to a page visited before still opens it at the top.
    await page.getByRole('link', { name: 'Tasks', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    await page.getByRole('link', { name: 'Settings', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Settings' })).toBeVisible()
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('TC-RESUME-E05: opening and closing a record keeps the list where it was', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 400 })
    await page.goto('/dashboard/tasks')
    const row = page.getByRole('button', { name: 'Refactor Budget page filters', exact: true })
    await row.scrollIntoViewIfNeeded()
    await page.evaluate(() => window.scrollBy({ top: 60, behavior: 'instant' }))
    const before = await page.evaluate(() => window.scrollY)
    await stored(page, before)
    expect(before).toBeGreaterThan(0)
    const near = async () => Math.abs((await page.evaluate(() => window.scrollY)) - before)

    await row.click() // a link-style move: ?open= is added
    await expect(page).toHaveURL(/open=/)
    await expect.poll(near).toBeLessThanOrEqual(2)
    await page.waitForTimeout(300) // nothing moves it a moment later either
    expect(await near()).toBeLessThanOrEqual(2)

    await page.goBack() // Back closes the record
    await expect(page).not.toHaveURL(/open=/)
    await page.waitForTimeout(300)
    expect(await near()).toBeLessThanOrEqual(2)
  })

  test('TC-RESUME-E06: a reload returns to the same scroll position', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 500 })
    await page.goto('/dashboard/settings')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }))
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(500)
    const before = await page.evaluate(() => window.scrollY)
    await stored(page, before)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect
      .poll(async () => Math.abs((await page.evaluate(() => window.scrollY)) - before))
      .toBeLessThanOrEqual(2)
  })
})
