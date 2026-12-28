import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// LIFE-A11Y-001: every screen, at phone, small phone, tablet and desktop widths, has no
// sideways scrolling and no automated WCAG 2.2 A/AA violations. Synthetic demo data only.
const ROUTES = [
  '/',
  '/dashboard',
  '/dashboard/today',
  '/dashboard/calendar',
  '/dashboard/tasks',
  '/dashboard/jobs',
  '/dashboard/projects',
  '/dashboard/goals',
  '/dashboard/prompts',
  '/dashboard/budget',
  '/dashboard/habits',
  '/dashboard/review',
  '/dashboard/food',
  '/dashboard/music',
  '/dashboard/watch',
  '/dashboard/library',
  '/dashboard/pages',
  '/dashboard/vault',
  '/dashboard/settings',
]
const WIDTHS = [320, 390, 768, 1280]

test.describe('Accessibility pass (LIFE-A11Y-001)', () => {
  test.skip(({ isMobile }) => isMobile, 'Widths are set per test; one browser project is enough.')

  for (const route of ROUTES) {
    test(`TC-A11Y-E01 ${route}: no sideways scroll at any width, no axe violations`, async ({
      page,
    }) => {
      test.setTimeout(60_000)
      // Collects every problem at every width, so one run lists them all.
      const problems: string[] = []
      for (const width of WIDTHS) {
        await page.setViewportSize({ width, height: 800 })
        await page.goto(route)
        // A freshly started dev server compiles each page on first request, which can take
        // several seconds in CI; the built site does not have this delay.
        await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible({
          timeout: 15_000,
        })
        const overflow = await page.evaluate(() => {
          const el = document.scrollingElement as HTMLElement
          return el.scrollWidth - el.clientWidth
        })
        if (overflow > 0) problems.push(`${width}px: scrolls sideways by ${overflow}px`)

        // Measure the settled page: wait for finite animations and transitions to finish.
        await page.waitForFunction(() =>
          document
            .getAnimations()
            .every(
              (a) => a.playState !== 'running' || a.effect?.getTiming().iterations === Infinity
            )
        )

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
          .analyze()
        const found = results.violations.map(
          (v) =>
            `${v.id} (${v.impact}): ${v.nodes
              .map((n) => `${n.target.join(' ')} ${n.any[0]?.message ?? ''}`.trim())
              .slice(0, 3)
              .join(' | ')}`
        )
        problems.push(...found.map((p) => `${width}px: ${p}`))
      }
      expect(problems, route).toEqual([])
    })
  }
})

test.describe('Accessibility pass: themes, menus and settings (LIFE-A11Y-001)', () => {
  test('TC-A11Y-E02: dark theme has no axe violations on the main screens', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'One browser project is enough for a colour check.')
    test.setTimeout(90_000)
    await page.addInitScript(() => localStorage.setItem('lifeos-theme', 'dark'))
    const problems: string[] = []
    for (const route of [
      '/',
      '/dashboard',
      '/dashboard/tasks',
      '/dashboard/prompts',
      '/dashboard/budget',
      '/dashboard/settings',
    ]) {
      await page.goto(route)
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      problems.push(
        ...results.violations.map(
          (v) =>
            `${route}: ${v.id} ${v.nodes
              .map((n) => n.target.join(' '))
              .slice(0, 2)
              .join(' | ')}`
        )
      )
    }
    expect(problems).toEqual([])
  })

  test('TC-A11Y-E03: the phone navigation drawer has no axe violations', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 })
    await page.goto('/dashboard')
    await page.getByRole('button', { name: 'Open navigation menu' }).click()
    await expect(page.getByRole('navigation', { name: 'Dashboard navigation' })).toBeVisible()
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(
      results.violations.map(
        (v) =>
          `${v.id} ${v.nodes
            .map((n) => n.target.join(' '))
            .slice(0, 2)
            .join(' | ')}`
      )
    ).toEqual([])
  })

  test('TC-A11Y-E04: a board card moves to another column with the keyboard alone', async ({
    page,
  }) => {
    await page.goto('/dashboard/tasks')
    await page.getByRole('tab', { name: 'Board' }).click()
    const board = page.getByTestId('task-board')
    const todo = board.locator('section[data-group="todo"]')
    const handle = todo.getByRole('button', { name: /^Move .+ \(now in To do\)$/ }).first()
    const label = (await handle.getAttribute('aria-label')) ?? ''
    const name = label.replace(/^Move /, '').replace(/ \(now in To do\)$/, '')

    // Escape closes the list and returns focus to the button.
    await handle.focus()
    await page.keyboard.press('Enter')
    const menu = page.getByRole('menu', { name: `Move ${name} to` })
    await expect(menu).toBeVisible()
    await expect(menu.getByRole('menuitem').first()).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)
    await expect(handle).toBeFocused()

    // Arrow keys, End and Home move through the columns and wrap; the open list passes axe.
    await page.keyboard.press('Enter')
    const items = menu.getByRole('menuitem')
    const count = await items.count()
    expect(count).toBeGreaterThan(1)
    await page.keyboard.press('ArrowDown')
    await expect(items.nth(1)).toBeFocused()
    await page.keyboard.press('End')
    await expect(items.nth(count - 1)).toBeFocused()
    await page.keyboard.press('ArrowDown')
    await expect(items.first()).toBeFocused()
    await page.keyboard.press('ArrowUp')
    await expect(items.nth(count - 1)).toBeFocused()
    const axe = await new AxeBuilder({ page })
      .include('[role="menu"]')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze()
    expect(axe.violations.map((v) => v.id)).toEqual([])

    // Tab closes the list and continues from the card, not from the top of the page.
    await page.keyboard.press('Tab')
    await expect(menu).toHaveCount(0)
    const inCard = await page.evaluate(
      () => document.activeElement?.closest('li')?.textContent?.length ?? 0
    )
    expect(inCard).toBeGreaterThan(0)
    await expect(handle).not.toBeFocused()

    // Space opens the list without choosing a column; Escape closes it again.
    await handle.focus()
    await page.keyboard.press(' ')
    await expect(menu).toBeVisible()
    await expect(items.first()).toBeFocused()
    await expect(todo.getByRole('button', { name: label })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(menu).toHaveCount(0)

    // A click on the handle opens the same list.
    await handle.click()
    await expect(menu).toBeVisible()
    await page.keyboard.press('Home')
    await expect(menu.getByRole('menuitem', { name: 'In progress' })).toBeFocused()
    await page.keyboard.press('Enter')
    const moved = board
      .locator('section[data-group="in_progress"]')
      .getByRole('button', { name: `Move ${name} (now in In progress)` })
    await expect(moved).toBeVisible()
    await expect(moved).toBeFocused()
    await expect(page.getByRole('status').getByText('Moved to In progress')).toBeVisible()
  })

  // The config asks every test for reduced motion; this one needs a device that does not, or
  // the system rule would hide whether the Settings choice works.
  test.describe(() => {
    test.use({ contextOptions: { reducedMotion: 'no-preference' } })
    test('TC-A11Y-E05: Reduce motion in Settings turns animation off and is remembered', async ({
      page,
    }) => {
      await page.goto('/dashboard/settings')
      const group = page.getByRole('radiogroup', { name: 'Motion' })
      const duration = () =>
        page.evaluate(
          () =>
            getComputedStyle(document.querySelector('[role="radio"]') as Element).transitionDuration
        )
      await expect(group.getByRole('radio', { name: /Match device/ })).toHaveAttribute(
        'aria-checked',
        'true'
      )
      // The device does not ask for reduced motion here (see test.use), so buttons animate.
      expect(await duration()).not.toBe('1e-05s')
      await group.getByRole('radio', { name: /Reduce motion/ }).click()
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced')
      expect(await duration()).toBe('1e-05s')

      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('data-motion', 'reduced')
      await expect(group.getByRole('radio', { name: /Reduce motion/ })).toHaveAttribute(
        'aria-checked',
        'true'
      )

      await group.getByRole('radio', { name: /Match device/ }).click()
      await expect(page.locator('html')).not.toHaveAttribute('data-motion', 'reduced')
      expect(await duration()).not.toBe('1e-05s')
    })
  })
})
