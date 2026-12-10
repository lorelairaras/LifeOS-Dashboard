import { test, expect } from '@playwright/test'

// ============================================================
// TC-FX — Flexibility: page templates, sidebar modules, Ctrl+K quick actions.
// ============================================================

const editor = (page: import('@playwright/test').Page) => page.locator('.bn-editor[contenteditable="true"]')

test.describe('Page templates', () => {
  test('TC-FX-001: a template from the pages list creates a filled page', async ({ page }) => {
    await page.goto('/dashboard/pages')
    await page.getByRole('group', { name: 'New from a template:' }).getByRole('button', { name: /Meeting notes/ }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]{36}$/)
    await expect(page.getByLabel('Page title')).toHaveValue(/^Meeting – /)
    await expect(editor(page)).toContainText('Action items')
  })

  test('TC-FX-002: a blank new page offers templates, and picking one fills it', async ({ page }) => {
    await page.goto('/dashboard/pages')
    await page.getByRole('button', { name: 'New page' }).first().click()
    await expect(editor(page)).toBeVisible()
    // Cards on desktop, a compact row on phones; role queries only see the visible one.
    const brief = page.getByRole('main').getByRole('button', { name: /Project brief/ })
    await brief.click()
    await expect(page.getByLabel('Page title')).toHaveValue('Project brief')
    await expect(editor(page)).toContainText('Out of scope')
    await expect(brief).toHaveCount(0)
    // Saved: survives a reload.
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('lifeos-demo-pages-v1') ?? ''))
      .toContain('Out of scope')
    await page.reload()
    await expect(editor(page)).toContainText('Out of scope')
  })
})

test.describe('Sidebar modules', () => {
  test.skip(({ isMobile }) => isMobile, 'The sidebar is a drawer on mobile')

  test('TC-FX-003: hiding a module removes it from the sidebar, and showing it brings it back', async ({ page }) => {
    await page.goto('/dashboard/settings')
    const nav = page.getByRole('navigation', { name: 'Dashboard navigation' })
    await expect(nav.getByRole('link', { name: 'Budget' })).toBeVisible()
    await page.getByRole('checkbox', { name: 'Budget' }).uncheck()
    await expect(nav.getByRole('link', { name: 'Budget' })).toHaveCount(0)
    await page.reload()
    await expect(nav.getByRole('link', { name: 'Budget' })).toHaveCount(0)
    await page.getByRole('checkbox', { name: 'Budget' }).check()
    await expect(nav.getByRole('link', { name: 'Budget' })).toBeVisible()
  })
})

test.describe('Quick actions', () => {
  test('TC-FX-004: Ctrl+K "New task" opens the task form', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    await page.getByRole('dialog', { name: 'Search' }).getByRole('combobox').fill('new task')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard\/tasks$/)
    await expect(page.getByRole('dialog').getByLabel(/title/i)).toBeVisible()
  })

  test('TC-FX-005: Ctrl+K "New page" opens a fresh page', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    // Actions are listed first, so Enter with no query runs "New page".
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]{36}$/)
    await expect(page.getByLabel('Page title')).toHaveValue('')
  })

  test('TC-FX-006: Ctrl+K finds templates', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    await page.getByRole('dialog', { name: 'Search' }).getByRole('combobox').fill('weekly plan')
    await page.keyboard.press('Enter')
    await expect(page.getByLabel('Page title')).toHaveValue(/^Week of /)
  })
})
