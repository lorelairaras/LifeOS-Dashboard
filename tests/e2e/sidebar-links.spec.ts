import { test, expect } from '@playwright/test'

// TC-NAV-E — sidebar links and the hidden AI Assistant (DEC: hidden until its approach is decided).

test.describe('Sidebar links', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('TC-NAV-E01: My portfolio opens the professional portfolio; Landing page opens LifeOS home', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    const sidebar = page.locator('aside')
    await expect(sidebar.getByRole('link', { name: 'My portfolio' })).toHaveAttribute(
      'href',
      'https://lorelairaras.github.io/Professional-Portfolio/'
    )
    await expect(sidebar.getByRole('link', { name: 'View portfolio' })).toHaveCount(0)
    await sidebar.getByRole('link', { name: 'Landing page' }).click()
    await expect(page).not.toHaveURL(/\/dashboard/)
  })

  test('TC-NAV-E02: AI Assistant is hidden from the sidebar, search and Settings; its old address redirects', async ({
    page,
  }) => {
    await page.goto('/dashboard')
    await expect(page.locator('aside').getByText('AI Assistant')).toHaveCount(0)
    await page.keyboard.press('Control+k')
    await page.keyboard.type('AI Assistant')
    await expect(page.getByRole('dialog').getByText('AI Assistant', { exact: true })).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.goto('/dashboard/settings')
    await expect(page.getByText('AI Assistant')).toHaveCount(0)

    await page.goto('/dashboard/oracle')
    await expect(page).toHaveURL(/\/dashboard\/?$/)
  })
})
