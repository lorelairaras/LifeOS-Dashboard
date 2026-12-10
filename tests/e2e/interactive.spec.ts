import { test, expect } from '@playwright/test'

// ============================================================
// TC-IX — Interactivity: Undo toasts, keyboard shortcuts, board drag and drop.
// ============================================================

const TASK = 'Refactor Budget page filters'

test.describe('Undo', () => {
  test('TC-IX-001: deleting a task offers Undo, which brings it back', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    const main = page.getByRole('main')
    await expect(main.getByText(TASK).first()).toBeVisible()
    await main.getByRole('button', { name: `Delete task: ${TASK}` }).first().click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(main.getByText(TASK)).toHaveCount(0)
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(main.getByText(TASK).first()).toBeVisible()
    // The restored task is saved, not just shown.
    await page.reload()
    await expect(page.getByRole('main').getByText(TASK).first()).toBeVisible()
  })

  test('TC-IX-002: ticking a task off on Today can be undone with Ctrl+Z', async ({ page }) => {
    await page.goto('/dashboard/today')
    const due = page.getByRole('region', { name: /^Due/ })
    await due.getByRole('button', { name: `Mark "${TASK}" as done` }).click()
    await expect(due.getByText(TASK)).toHaveCount(0)
    await expect(page.getByRole('status').getByText(`Done: ${TASK}`)).toBeVisible()
    await page.locator('body').click({ position: { x: 5, y: 5 } })
    await page.keyboard.press('Control+z')
    await expect(due.getByText(TASK)).toBeVisible()
  })
})

test.describe('Keyboard shortcuts', () => {
  test('TC-IX-003: Ctrl+/ opens the shortcuts list, Esc closes it', async ({ page }) => {
    await page.goto('/dashboard')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.keyboard.press('Control+/')
    const dialog = page.getByRole('dialog', { name: 'Keyboard shortcuts' })
    await expect(dialog).toBeVisible()
    await expect(dialog.getByText(/Search pages and modules/)).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
  })
})

test.describe('Board drag and drop', () => {
  test.skip(({ isMobile }) => isMobile, 'Drag and drop is a desktop pointer interaction; phones use the edit form')

  test('TC-IX-004: dragging a task card to another column changes its status, with Undo', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('tab', { name: 'Board' }).click()
    const board = page.getByTestId('task-board')
    const card = board.locator('li', { hasText: TASK })
    const target = board.locator('section[data-group="in_progress"]')
    const handle = card.locator('[data-drag-handle]')
    await handle.scrollIntoViewIfNeeded()
    await handle.dragTo(target, { sourcePosition: { x: 6, y: 12 } })
    await expect(target.getByText(TASK)).toBeVisible()
    await expect(page.getByRole('status').getByText('Moved to In progress')).toBeVisible()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(target.getByText(TASK)).toHaveCount(0)
  })
})
