import { test, expect, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// LIFE-NFR-002: the page editor, its menus, and the dialogs, which the scan of whole pages in
// a11y-pass.spec.ts does not open. Made-up data only.
const editor = (page: Page) => page.locator('.bn-editor[contenteditable="true"]')

/**
 * Three faults of the editor library are accepted, and nothing else is left out. How screen readers
 * deal with them was not tried (see docs/qa/screen-reader-check):
 * - after the first menu it says whether a menu is open, which the standard does not allow for a
 *   text area;
 * - Tab does not reach its list of blocks. The arrow keys do move through it;
 * - its emoji table counts rows and columns from 0 and not from 1.
 */
const KNOWN = [
  'aria-allowed-attr .tiptap aria-expanded',
  'scrollable-region-focusable #bn-suggestion-menu',
]

async function problems(page: Page, part = 'html') {
  const { violations } = await new AxeBuilder({ page })
    .include(part)
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
    .analyze()
  return violations
    .flatMap((v) =>
      v.nodes.map((n) => {
        const attr = /not allowed: (.+)/.exec(n.failureSummary ?? '')?.[1]?.replace(/="\w*"/g, '')
        const zero = /value: aria-(row|col)index="0"$/.test((n.failureSummary ?? '').trim())
        return [v.id, n.target.join(' '), attr, zero && 'counts from 0'].filter(Boolean).join(' ')
      })
    )
    .filter((p) => !KNOWN.includes(p))
}
const EMOJI_COUNT = /^aria-valid-attr-value .* counts from 0$/

async function newPage(page: Page) {
  await page.goto('/dashboard/pages')
  await page.getByRole('button', { name: 'New page' }).first().click()
  await editor(page).click()
}

test.describe('Editor and dialogs for everyone (LIFE-NFR-002)', () => {
  for (const theme of ['light', 'dark'])
    test(`TC-A11Y-E06: an open page has no faults and its writing area has a name, ${theme}`, async ({
      page,
    }) => {
      await page.addInitScript((t) => localStorage.setItem('lifeos-theme', t), theme)
      await page.goto('/dashboard/pages/demo-note-1')
      await expect(page.getByRole('textbox', { name: 'Page text' })).toBeVisible()
      expect(await problems(page)).toEqual([])
    })

  test('TC-A11Y-E07: the list of blocks has a name and works with the arrow keys', async ({
    page,
  }) => {
    await newPage(page)
    await page.keyboard.type('/')
    const list = page.getByRole('listbox', { name: 'Blocks' })
    await expect(list).toBeVisible()
    await expect(list.getByRole('option').first()).toHaveAttribute('aria-selected', 'true')
    await page.keyboard.press('ArrowDown')
    await expect(list.getByRole('option').nth(1)).toHaveAttribute('aria-selected', 'true')
    expect(await problems(page)).toEqual([])
  })

  test('TC-A11Y-E11: the emoji menu opens, and its emoji have names', async ({ page }) => {
    await newPage(page)
    await page.keyboard.type(':smi')
    const menu = page.locator('#bn-suggestion-menu')
    await expect(menu.locator('button[aria-label*="smil" i]:visible').first()).toBeVisible()
    expect((await problems(page)).filter((p) => !EMOJI_COUNT.test(p))).toEqual([])
  })

  test('TC-A11Y-E12: a click on a folding arrow leaves the cursor in the text', async ({
    page,
  }) => {
    await newPage(page)
    await page.keyboard.type('/toggle list')
    await expect(page.getByRole('option', { name: /toggle list/i }).first()).toBeVisible()
    await page.keyboard.press('Enter')
    await page.keyboard.type('Before')
    await page.locator('.bn-toggle-button').click()
    await expect(editor(page)).toBeFocused()
    await page.keyboard.type('After')
    await expect(editor(page)).toContainText('BeforeAfter')
  })

  test('TC-A11Y-E08: every button for selected text has a name', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Phones use their own selection menu.')
    await newPage(page)
    await page.keyboard.type('Some words')
    await page.keyboard.press('Shift+Home')
    await expect(page.getByRole('combobox', { name: 'Block type' })).toBeVisible()
    // Only the buttons: for a moment they cover the tag field behind them.
    expect(await problems(page, '.bn-formatting-toolbar')).toEqual([])
  })

  test('TC-A11Y-E09: the keyboard can leave the writing area in both directions', async ({
    page,
    browserName,
  }) => {
    test.skip(browserName === 'webkit', 'Safari passes over links with Tab by its own setting.')
    await page.goto('/dashboard/pages/demo-note-1')
    await editor(page).click()
    const inside = () =>
      page.evaluate(() => !!document.activeElement?.closest('.bn-editor, .bn-container, .bn-root'))
    const before = await editor(page).innerText()
    for (let i = 0; i < 5 && (await inside()); i++) await page.keyboard.press('Tab')
    expect(await inside()).toBe(false)
    await editor(page).click()
    for (let i = 0; i < 5 && (await inside()); i++) await page.keyboard.press('Shift+Tab')
    expect(await inside()).toBe(false)
    expect(await editor(page).innerText()).toBe(before)
  })

  const DIALOGS: [string, string | RegExp][] = [
    ['tasks', /add task/i],
    ['projects', /add project/i],
    ['goals', 'Add Goal'],
    ['jobs', /log application|add application/i],
    ['budget', /add entry/i],
    ['library', 'Add link'],
    ['settings', 'Set a password'],
    ['', 'Quick capture'],
  ]
  test('TC-A11Y-E10: the main dialogs have no faults', async ({ page, isMobile }) => {
    test.skip(isMobile, 'One size is enough: the dialogs are the same.')
    test.setTimeout(90_000)
    for (const [screen, button] of DIALOGS) {
      await page.goto(`/dashboard/${screen}`)
      await page.getByRole('button', { name: button }).first().click()
      await expect(page.getByRole('dialog')).toBeVisible()
      expect(await problems(page), screen || 'home').toEqual([])
    }
  })
})
