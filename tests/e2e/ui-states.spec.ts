import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-STATES-E — Interface states (LIFE-STATES-001). Synthetic example data only.
// Page code is served by the Vite dev server as /src/.../BudgetPage.tsx, so the tests delay or
// block that one file to simulate a slow or failed download.
// ============================================================

const BUDGET_MODULE = '**/pages/BudgetPage.tsx*'
const toast = (page: Page, text: string) =>
  page.getByRole('status').locator(':scope > div').filter({ hasText: text })

test.describe('Interface states', () => {
  test('TC-STATES-E01: a slow page shows loading, then a slow-connection message, then the page', async ({
    page,
  }) => {
    test.setTimeout(45_000)
    let release: () => void = () => undefined
    const held = new Promise<void>((r) => (release = r))
    await page.route(BUDGET_MODULE, async (route) => {
      await held
      await route.continue()
    })
    await page.goto('/dashboard/budget', { waitUntil: 'commit' })

    await expect(page.getByText('Loading page…')).toBeVisible({ timeout: 5_000 })
    await expect(page.getByText('This is taking longer than usual.', { exact: false })).toBeVisible(
      {
        timeout: 12_000,
      }
    )
    await expect(page.getByRole('button', { name: 'Reload page' })).toBeVisible()

    release()
    await expect(page.getByRole('heading', { level: 1, name: /Budget/ })).toBeVisible()
    await expect(page.getByText('Loading page…')).toHaveCount(0)
  })

  test('TC-STATES-E02: offline and back online notices', async ({ page, context }) => {
    await page.goto('/dashboard/tasks')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()

    await context.setOffline(true)
    const offline = page.getByRole('alert').filter({ hasText: "You're offline" })
    await expect(offline).toBeVisible()
    await expect(offline).toContainText('Your work is still saved on this device')
    // Work keeps going offline: the list is still usable.
    await expect(page.getByTestId('task-list')).toBeVisible()

    await context.setOffline(false)
    await expect(offline).toHaveCount(0)
    await expect(page.getByText('Back online')).toBeVisible()
    await expect(page.getByText('Back online')).toHaveCount(0, { timeout: 8_000 })
  })

  test('TC-STATES-E03: a page that fails to download shows a message; the rest keeps working', async ({
    page,
    context,
    isMobile,
  }) => {
    await page.route(BUDGET_MODULE, (route) => route.abort())
    await page.goto('/dashboard/budget')
    const problem = page.getByRole('alert').filter({ hasText: "This page couldn't load" })
    await expect(problem).toBeVisible()
    await expect(problem).toContainText('Your saved work is safe')
    await expect(problem.getByRole('button', { name: 'Reload page' })).toBeVisible()

    test.skip(isMobile, 'The sidebar is a drawer on phones; the desktop run covers moving away.')
    // Moving to another page clears the message.
    await page.getByRole('link', { name: 'Tasks', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    await expect(problem).toHaveCount(0)

    // Offline, a page not opened yet says so and offers no reload that would fail.
    await page.unroute(BUDGET_MODULE)
    await context.setOffline(true)
    await page.getByRole('link', { name: 'Prompts', exact: true }).click()
    const offlineProblem = page
      .getByRole('alert')
      .filter({ hasText: "This page can't load while you're offline" })
    await expect(offlineProblem).toBeVisible()
    await expect(offlineProblem.getByRole('button', { name: 'Reload page' })).toHaveCount(0)
    await context.setOffline(false)
  })

  test('TC-STATES-E04: blocked storage is explained', async ({ page }) => {
    await page.addInitScript(() => {
      Storage.prototype.setItem = () => {
        throw new DOMException('Storage is blocked', 'SecurityError')
      }
    })
    await page.goto('/dashboard/tasks')
    const notice = page.getByRole('alert').filter({ hasText: 'This browser is blocking storage' })
    await expect(notice).toBeVisible()
    await expect(notice).toContainText('changes last only until you close this tab')
  })

  test('TC-STATES-E05: a blocked clipboard says so instead of claiming success', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: () => Promise.reject(new DOMException('denied', 'NotAllowedError')) },
      })
      document.execCommand = () => false
    })
    await page.goto('/dashboard/prompts')
    const copy = page.getByTestId('copy-button').first()
    const storedBefore = await page.evaluate(() => localStorage.getItem('lifeos-demo-prompts-v1'))
    await copy.click()
    await expect(copy).toHaveText("Couldn't copy")
    await expect(copy).toHaveAttribute('aria-label', /blocked the clipboard/)
    await expect(page.getByTestId('copy-button').filter({ hasText: 'Copied!' })).toHaveCount(0)
    // A failed copy is not recorded as a use of the prompt.
    expect(await page.evaluate(() => localStorage.getItem('lifeos-demo-prompts-v1'))).toBe(
      storedBefore
    )
    // Focus stays on the button after the fallback attempt.
    await expect(copy).toBeFocused()
  })

  test('TC-STATES-E06: a refused form focuses the field to fix; a new record confirms with Undo', async ({
    page,
  }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('button', { name: 'Add Task', exact: true }).first().click()
    const dialog = page.getByRole('dialog')
    await dialog.getByRole('button', { name: 'Create Task', exact: true }).click()
    const title = dialog.getByLabel(/^Title/)
    await expect(title).toBeFocused()
    await expect(title).toHaveAttribute('aria-invalid', 'true')
    await expect(dialog.getByRole('alert')).toHaveText('Title is required.')

    await title.fill('Plan the quarterly review')
    await dialog.getByRole('button', { name: 'Create Task', exact: true }).click()
    const added = toast(page, 'Task added: Plan the quarterly review')
    await expect(added).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Plan the quarterly review', exact: true })
    ).toBeVisible()
    await added.getByRole('button', { name: 'Undo' }).click()
    await expect(
      page.getByRole('button', { name: 'Plan the quarterly review', exact: true })
    ).toHaveCount(0)
  })

  test('TC-STATES-E07: a page that crashes shows a message in that page; Try again and moving on work', async ({
    page,
    isMobile,
  }) => {
    await page.goto('/dashboard/dev-crash')
    const problem = page.getByRole('alert').filter({ hasText: 'Something went wrong on this page' })
    await expect(problem).toBeVisible()
    await expect(problem).toContainText('Your saved work is safe')
    // Not React Router's developer page, and not the app-wide screen.
    await expect(page.getByText('Unexpected Application Error')).toHaveCount(0)
    // Try again re-renders the page; it fails again, so the message stays.
    await problem.getByRole('button', { name: 'Try again' }).click()
    await expect(problem).toBeVisible()

    test.skip(isMobile, 'The sidebar is a drawer on phones; the desktop run covers moving away.')
    await page.getByRole('link', { name: 'Tasks', exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    await expect(problem).toHaveCount(0)
  })

  test('TC-STATES-E08: Undo of "added" keeps a record that was changed since', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('button', { name: 'Add Task', exact: true }).first().click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel(/^Title/).fill('Draft the budget review')
    await dialog.getByRole('button', { name: 'Create Task', exact: true }).click()
    const added = toast(page, 'Task added: Draft the budget review')
    await expect(added).toBeVisible()

    // Change it in the side panel before pressing Undo.
    await page.getByRole('button', { name: 'Draft the budget review', exact: true }).click()
    const panel = page.getByRole('dialog')
    await panel.getByLabel(/^Notes/).fill('Edited after adding')
    await panel.getByRole('button', { name: 'Save Changes' }).click()
    await panel.getByRole('button', { name: 'Close panel' }).click()

    await added.getByRole('button', { name: 'Undo' }).click()
    await expect(
      toast(page, 'Kept "Draft the budget review" because it changed after you added it')
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Draft the budget review', exact: true })
    ).toBeVisible()
  })
})

test.describe('Interface states: moving between pages', () => {
  test.skip(
    ({ isMobile }) => isMobile,
    'The sidebar is a drawer on phones; the desktop run covers this.'
  )

  test('TC-STATES-E09: a slow page opened from the sidebar shows loading feedback', async ({
    page,
  }) => {
    test.setTimeout(45_000)
    await page.goto('/dashboard/tasks')
    await expect(page.getByRole('heading', { level: 1, name: 'Tasks' })).toBeVisible()
    let release: () => void = () => undefined
    const held = new Promise<void>((r) => (release = r))
    await page.route(BUDGET_MODULE, async (route) => {
      await held
      await route.continue()
    })
    await page.getByRole('link', { name: 'Budget', exact: true }).click()
    await expect(page.getByText('Loading page…')).toBeVisible({ timeout: 5_000 })
    release()
    await expect(page.getByRole('heading', { level: 1, name: /Budget/ })).toBeVisible()
  })
})
