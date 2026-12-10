import { test, expect, type Page as PwPage } from '@playwright/test'

// ============================================================
// TC-PG-E — Nested pages and block editor (spec: docs/uiux/pages-editor-design_v0.1.0.md)
// TC-PG-E01..E06 replace TC-KV-001..006 (Notes became Pages).
// Demo mode: pages are kept in localStorage, so reload tests are meaningful.
// ============================================================

const editor = (page: PwPage) => page.locator('.bn-editor[contenteditable="true"]')

async function openNewPage(page: PwPage) {
  await page.goto('/dashboard/pages')
  await page.getByRole('button', { name: 'New page' }).first().click()
  await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]{36}$/)
  await expect(editor(page)).toBeVisible()
}

test.describe('Pages list', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/dashboard/pages')
  })

  test('TC-PG-E01: demo pages are listed on load (was TC-KV-001)', async ({ page }) => {
    await expect(page.getByRole('heading', { name: 'Pages', level: 1 })).toBeVisible()
    const list = page.getByTestId('page-list')
    await expect(list.getByRole('link', { name: 'Product thinking frameworks' })).toBeVisible()
    await expect(list.getByRole('link', { name: 'Getting started' })).toBeVisible()
  })

  test('TC-PG-E03: search matches titles and body text (was TC-KV-003)', async ({ page }) => {
    await page.getByLabel('Search pages').fill('React patterns')
    await expect(page.getByRole('main').getByRole('link', { name: 'React patterns I always forget' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toHaveCount(0)
    // Body text, not just titles
    await page.getByLabel('Search pages').fill('Teresa Torres')
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toBeVisible()
  })

  test('TC-PG-E04: tag filter narrows the list (was TC-KV-004)', async ({ page }) => {
    await page.getByRole('group', { name: 'Filter by tag' }).getByRole('button', { name: 'career', exact: true }).click()
    await expect(page.getByRole('main').getByRole('link', { name: 'Interview prep - BA questions' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'System design notes' })).toHaveCount(0)
  })

  test('TC-PG-E06: delete a page with confirmation (was TC-KV-005)', async ({ page }) => {
    await page.getByRole('button', { name: 'Delete page Books to read this year' }).click()
    const dialog = page.getByRole('alertdialog')
    await expect(dialog).toBeVisible()
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toHaveCount(0)
    await page.reload()
    await expect(page.getByRole('main').getByRole('link', { name: 'Product thinking frameworks' })).toBeVisible()
    await expect(page.getByRole('main').getByRole('link', { name: 'Books to read this year' })).toHaveCount(0)
  })

  test('TC-PG-E07: old Notes link redirects to Pages', async ({ page }) => {
    await page.goto('/dashboard/vault')
    await expect(page).toHaveURL(/\/dashboard\/pages$/)
  })
})

test.describe('Page editor', () => {
  test('TC-PG-E02: create a page, title it, write in it, and it survives a reload (was TC-KV-002)', async ({ page }) => {
    await openNewPage(page)
    await page.getByLabel('Page title').fill('E2E plan')
    await editor(page).click()
    await page.keyboard.type('Written by Playwright')
    await expect(page.getByText('Written by Playwright')).toBeVisible()
    // Autosave is debounced (500 ms); wait for it to land in storage.
    await expect
      .poll(() => page.evaluate(() => localStorage.getItem('lifeos-demo-pages-v1') ?? ''))
      .toContain('Written by Playwright')
    await page.reload()
    await expect(page.getByLabel('Page title')).toHaveValue('E2E plan')
    await expect(page.getByText('Written by Playwright')).toBeVisible()
  })

  test('TC-PG-E05: rename an existing page (was TC-KV-006)', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-note-5')
    await expect(page.getByLabel('Page title')).toHaveValue('System design notes')
    await page.getByLabel('Page title').fill('System design notes v2')
    await page.getByRole('link', { name: 'Pages', exact: true }).first().click()
    await expect(page.getByRole('main').getByRole('link', { name: 'System design notes v2' })).toBeVisible()
  })

  test('TC-PG-E08: migrated note text opens as editable blocks', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-note-1')
    await expect(editor(page)).toContainText('Jobs-to-be-Done')
  })

  test('TC-PG-E09: add a sub-page; breadcrumb and parent list show the nesting', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-career')
    await page.getByRole('button', { name: 'Add a sub-page' }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]{36}$/)
    await page.getByLabel('Page title').fill('Salary research')
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' })
    await expect(crumbs.getByRole('link', { name: /Career/ })).toBeVisible()
    await crumbs.getByRole('link', { name: /Career/ }).click()
    await expect(page.getByRole('region', { name: 'Sub-pages' }).getByRole('link', { name: 'Salary research' })).toBeVisible()
  })

  test('TC-PG-E10: deleting a parent also deletes its sub-pages', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-career')
    await page.getByRole('button', { name: 'Delete page' }).click()
    const dialog = page.getByRole('alertdialog')
    await expect(dialog).toContainText('sub-page')
    await dialog.getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(page).toHaveURL(/\/dashboard\/pages$/)
    await expect(page.getByRole('main').getByRole('link', { name: 'Interview prep - BA questions' })).toHaveCount(0)
  })

  test('TC-PG-E11: export downloads the page as Markdown', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-welcome')
    await expect(editor(page)).toContainText('Welcome to your workspace')
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Export page as Markdown' }).click(),
    ])
    expect(download.suggestedFilename()).toBe('getting-started.md')
    const stream = await download.createReadStream()
    let text = ''
    for await (const chunk of stream) text += chunk.toString()
    expect(text).toContain('# Getting started')
    expect(text).toContain('Welcome to your workspace')
  })

  test('TC-PG-E12: pages are searchable from Ctrl+K', async ({ page }) => {
    await page.goto('/dashboard/pages')
    await expect(page.getByRole('heading', { name: 'Pages', level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    await page.getByRole('dialog', { name: 'Search' }).getByRole('combobox').fill('chatbot delivery')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard\/pages\/demo-note-6$/)
  })

  test('TC-PG-E15: typing then reloading at once keeps the text and the title', async ({ page }) => {
    await openNewPage(page)
    await page.getByLabel('Page title').fill('Quick reload')
    await editor(page).click()
    await page.keyboard.type('Saved before the debounce')
    // No wait: the unload flush must save it.
    await page.reload()
    await expect(page.getByLabel('Page title')).toHaveValue('Quick reload')
    await expect(editor(page)).toContainText('Saved before the debounce')
  })

  test('TC-PG-E16: opening a migrated note does not rewrite it', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-note-1')
    await expect(editor(page)).toContainText('Jobs-to-be-Done')
    await page.waitForTimeout(800) // longer than the save debounce
    const stored = await page.evaluate(() => {
      const all = JSON.parse(localStorage.getItem('lifeos-demo-pages-v1') ?? '[]') as { id: string; contentMd: string | null; content: unknown }[]
      return all.find((p) => p.id === 'demo-note-1')
    })
    expect(stored?.contentMd).toContain('Jobs-to-be-Done')
    expect(stored?.content).toBeNull()
  })

  test('TC-PG-E17: icon picker closes on Escape and returns focus', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-career')
    await page.getByRole('button', { name: 'Change page icon' }).click()
    const picker = page.getByRole('group', { name: 'Choose an icon' })
    await expect(picker).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(picker).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Change page icon' })).toBeFocused()
  })

  test('TC-PG-E18: page icons are drawn icons stored by name, never emoji', async ({ page }) => {
    await page.goto('/dashboard/pages/demo-page-career')
    await page.getByRole('button', { name: 'Change page icon' }).click()
    await page.getByRole('button', { name: 'Reading icon' }).click()
    await expect(page.getByRole('button', { name: 'Change page icon' }).locator('svg')).toBeVisible()
    const icon = await page.evaluate(() => {
      const all = JSON.parse(localStorage.getItem('lifeos-demo-pages-v1') ?? '[]') as { id: string; icon: string | null }[]
      return all.find((p) => p.id === 'demo-page-career')?.icon
    })
    expect(icon).toBe('book-open')
    // No emoji anywhere in the sidebar page tree or the page.
    const text = await page.locator('body').innerText()
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u)
  })

  test('TC-PG-E13: unknown page id shows a clear not-found message', async ({ page }) => {
    await page.goto('/dashboard/pages/does-not-exist')
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  })
})

test.describe('Sidebar page tree', () => {
  test.skip(({ isMobile }) => isMobile, 'Sidebar is a drawer on mobile; covered by page-level tests')

  test('TC-PG-E14: tree expands to show sub-pages and adds pages inside a parent', async ({ page }) => {
    await page.goto('/dashboard')
    const tree = page.getByRole('navigation', { name: 'Dashboard navigation' })
    await tree.getByRole('button', { name: 'Expand Career' }).click()
    await expect(tree.getByRole('link', { name: 'Interview prep - BA questions' })).toBeVisible()
    await tree.getByRole('button', { name: 'Add a page inside Career' }).click({ force: true })
    await expect(page).toHaveURL(/\/dashboard\/pages\/[0-9a-f-]{36}$/)
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: /Career/ })).toBeVisible()
  })
})

test.describe('Search inside pages', () => {
  test('TC-PG-E18: Ctrl+K finds a page by words in its body', async ({ page }) => {
    await page.goto('/dashboard/pages')
    await expect(page.getByRole('heading', { name: 'Pages', level: 1 })).toBeVisible()
    await page.keyboard.press('Control+k')
    await page.getByRole('dialog', { name: 'Search' }).getByRole('combobox').fill('Teresa Torres')
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\/dashboard\/pages\/demo-note-4$/)
  })
})
