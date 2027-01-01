import { test, expect, type Locator } from '@playwright/test'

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

  test('TC-IX-008: Undo still works after moving to another page (review finding 1)', async ({ page }) => {
    await page.goto('/dashboard/tasks')
    const main = page.getByRole('main')
    await main.getByRole('button', { name: `Delete task: ${TASK}` }).first().click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(main.getByText(TASK)).toHaveCount(0)
    await page.evaluate(() => {
      window.history.pushState({}, '', '/dashboard/prompts')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    await expect(page.getByRole('heading', { level: 1, name: /Prompts/ })).toBeVisible()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await page.goto('/dashboard/tasks')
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

async function middleOf(place: Locator): Promise<[number, number]> {
  const box = await place.boundingBox()
  if (!box) throw new Error('column not visible')
  return [box.x + box.width / 2 + 10, box.y + box.height / 2 + 10]
}

test.describe('Board drag and drop', () => {
  test.skip(({ isMobile }) => isMobile, 'Drag and drop is a desktop pointer interaction; phones use the edit form')

  test('TC-IX-004: dragging a task card to another column changes its status, with Undo', async ({ page, browserName }) => {
    // Playwright cannot drag in this engine on Windows. TC-A11Y-E04 moves a card there without dragging.
    test.skip(browserName === 'webkit' && process.platform === 'win32', 'Not possible in this engine on Windows')
    await page.goto('/dashboard/tasks')
    await page.getByRole('tab', { name: 'Board' }).click()
    const board = page.getByTestId('task-board')
    const card = board.locator('li', { hasText: TASK })
    const target = board.locator('section[data-group="in_progress"]')
    const handle = card.locator('[data-drag-handle]')
    await handle.scrollIntoViewIfNeeded()
    // Drag the way a person does: press, move a little to start the drag, then move to the column.
    // (dragTo can scroll the page between press and first move, so Chromium starts the drag from
    // whichever card is under the pointer after the scroll.)
    const box = await handle.boundingBox()
    if (!box) throw new Error('drag handle not visible')
    await page.mouse.move(box.x + 6, box.y + 12)
    await page.mouse.down()
    await page.mouse.move(box.x + 30, box.y + 30, { steps: 3 })
    await target.hover()
    // Safari's engine first says that the card entered the column, and only at the next movement that it
    // may be dropped there. A hand always moves a little more, and so does this test.
    await page.mouse.move(...(await middleOf(target)), { steps: 3 })
    await page.mouse.up()
    await expect(target.getByText(TASK)).toBeVisible()
    await expect(page.getByRole('status').getByText('Moved to In progress')).toBeVisible()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(target.getByText(TASK)).toHaveCount(0)
  })
})

test.describe('Landing effects', () => {
  test('TC-IX-005: the before/after slider moves with the keyboard', async ({ page }) => {
    await page.goto('/')
    const slider = page.getByRole('slider', { name: 'Compare scattered apps with LifeOS' })
    await slider.scrollIntoViewIfNeeded()
    await expect(slider).toHaveValue('55')
    await slider.focus()
    await page.keyboard.press('ArrowRight')
    await page.keyboard.press('ArrowRight')
    await expect(slider).toHaveValue('57')
    await page.keyboard.press('Home')
    await expect(slider).toHaveValue('0')
    // Both views stay available to screen readers whatever the position.
    await expect(page.getByRole('img', { name: /Before LifeOS/ })).toHaveCount(1)
  })

  test('TC-IX-006: every module in the accordion links to its page and keeps its summary readable', async ({ page }) => {
    await page.goto('/')
    const list = page.getByRole('list', { name: 'LifeOS modules' })
    await expect(list.getByRole('listitem')).toHaveCount(7)
    const jobs = list.getByRole('link', { name: /Job Tracker/ })
    await expect(jobs).toHaveAttribute('href', /dashboard\/jobs$/)
    await expect(jobs).toContainText('Track every application')
  })

  test('TC-IX-007: reduced motion turns off the hero tilt', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    const tilt = page.locator('[data-tilt]').first()
    const box = await tilt.boundingBox()
    if (box) await page.mouse.move(box.x + 10, box.y + 10)
    await expect(tilt).not.toHaveAttribute('style', /--tilt-x/)
  })
})
