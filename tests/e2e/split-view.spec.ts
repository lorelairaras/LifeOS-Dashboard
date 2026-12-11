import { test, expect } from '@playwright/test'

// LIFE-SPLIT-001 (UX-11): read another page beside the one you are editing. Synthetic data only.
test.describe('Split view', () => {
  test('TC-SPLIT-E01: open a page beside, read it, open it, close the pane', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Side by side is for wide screens; E02 covers phones.')
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/dashboard/pages/demo-page-welcome')
    await expect(page.getByTestId('page-editor')).toBeVisible()

    await page.getByRole('button', { name: 'Open beside' }).click()
    await expect(page).toHaveURL(/beside=/)
    const pane = page.getByRole('complementary', { name: 'Reading pane' })
    await expect(pane.getByText('Choose a page to read beside this one.')).toBeVisible()
    // Keyboard users continue in the list.
    await expect(pane.getByLabel('Page to read')).toBeFocused()
    // The page being edited is not offered.
    await expect(pane.getByRole('option', { name: 'Getting started' })).toHaveCount(0)

    await pane.getByLabel('Page to read').selectOption({ label: 'Career' })
    const reading = page.getByRole('complementary', { name: 'Reading: Career' })
    await expect(reading.getByRole('heading', { name: 'Career' })).toBeVisible()
    await expect(page).toHaveURL(/beside=demo-page-career/)

    // Side by side: the pane is to the right of the page.
    const main = await page.getByTestId('page-editor').boundingBox()
    const side = await reading.boundingBox()
    expect(side!.x).toBeGreaterThan(main!.x + main!.width - 1)

    // The reference is for reading only; the page itself stays editable.
    const refEditor = reading.getByTestId('reference-editor').locator('[contenteditable]').first()
    await expect(refEditor).toHaveAttribute('contenteditable', 'false')
    await expect(
      page.getByTestId('page-editor').locator('[contenteditable]').first()
    ).toHaveAttribute('contenteditable', 'true')

    // Kept after a reload.
    await page.reload()
    await expect(reading.getByRole('heading', { name: 'Career' })).toBeVisible()

    // Open switches to that page.
    await reading.getByRole('link', { name: 'Open' }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages\/demo-page-career$/)
    await expect(page.getByRole('complementary', { name: /Reading/ })).toHaveCount(0)

    // Back returns with the pane; Close removes it.
    await page.goBack()
    await expect(reading).toBeVisible()
    await reading.getByRole('button', { name: 'Close reading pane' }).click()
    await expect(page).not.toHaveURL(/beside=/)
    await expect(page.getByRole('complementary', { name: /Reading/ })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Open beside' })).toBeFocused()
  })

  test('TC-SPLIT-E02: on a phone the button is hidden; a shared address shows the page below', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/dashboard/pages/demo-page-welcome')
    await expect(page.getByTestId('page-editor')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Open beside' })).toBeHidden()

    await page.goto('/dashboard/pages/demo-page-welcome?beside=demo-page-career')
    const reading = page.getByRole('complementary', { name: 'Reading: Career' })
    await expect(reading).toBeVisible()
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth
    )
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('TC-SPLIT-E03: a deleted or unknown reference page says so', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-welcome?beside=no-such-page')
    await expect(
      page.getByText('That page no longer exists. Choose another page to read.')
    ).toBeVisible()
  })
})
