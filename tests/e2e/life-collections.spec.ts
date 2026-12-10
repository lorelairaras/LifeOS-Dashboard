import { test, expect } from '@playwright/test'

// ============================================================
// TC-FD-E / TC-SH-E — Food (LIFE-FOOD-001), Music (LIFE-MUSIC-001),
// Watch & Read (LIFE-WATCH-001). Example data is synthetic.
// ============================================================

test.describe('Food', () => {
  test('TC-FD-E01: add a want-to-try dish; it shows in Next up; delete and Undo', async ({
    page,
  }) => {
    await page.goto('/dashboard/food')
    await page.getByRole('button', { name: 'Add food' }).first().click()
    const dialog = page.getByRole('dialog', { name: 'Add food' })
    await dialog.getByLabel('Name').fill('Laksa')
    await dialog.getByLabel('Cuisine').fill('Malaysian')
    await dialog.getByText('Want to try').click()
    await dialog.getByRole('button', { name: 'Add food' }).click()
    await expect(page.getByRole('status').getByText('Added Laksa to want to try')).toBeVisible()

    await page.getByRole('tab', { name: /Favourites/ }).click()
    const list = page.getByRole('list', { name: 'Food list' })
    await expect(list.getByText('Laksa')).toBeVisible()
    await list.getByRole('button', { name: 'Delete Laksa' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(list.getByText('Laksa')).toHaveCount(0)
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(list.getByText('Laksa')).toBeVisible()
  })

  test('TC-FD-E02: Log it from Next up marks a want-to-try entry as tried', async ({ page }) => {
    await page.goto('/dashboard/food')
    const card = page
      .getByRole('list', { name: 'Suggestions' })
      .getByRole('listitem')
      .filter({ hasText: 'Khao soi' })
    await expect(card.getByText(/want-to-try list since/)).toBeVisible()
    await card.getByRole('button', { name: 'Log Khao soi as a meal' }).click()
    const dialog = page.getByRole('dialog', { name: 'Log a meal' })
    await expect(dialog.getByLabel('What you ate')).toHaveValue('Khao soi')
    await dialog.getByRole('button', { name: 'Log meal' }).click()
    await expect(page.getByRole('status').getByText('Logged Khao soi')).toBeVisible()
    // No longer a want-to-try suggestion.
    await expect(page.getByRole('list', { name: 'Suggestions' }).getByText(/Khao soi/)).toHaveCount(
      0
    )

    await page.getByRole('tab', { name: 'Meal log' }).click()
    await expect(
      page.getByRole('tabpanel', { name: 'Meal log' }).getByText('Khao soi')
    ).toBeVisible()
    await page.getByRole('tab', { name: /Favourites/ }).click()
    await expect(
      page
        .getByRole('list', { name: 'Food list' })
        .getByRole('listitem')
        .filter({ hasText: 'Khao soi' })
        .getByText('Had today')
    ).toBeVisible()
  })
})

test.describe('Shelves', () => {
  test('TC-SH-E01: +1 episode moves progress on; Undo puts it back', async ({ page }) => {
    await page.goto('/dashboard/watch')
    const card = page
      .getByRole('list', { name: 'Suggestions' })
      .getByRole('listitem')
      .filter({ hasText: 'Starlit Harbour' })
    await expect(card.getByText('Episode 7 of 12 is next')).toBeVisible()
    await card.getByRole('button', { name: '+1 episode: Starlit Harbour' }).click()
    await expect(
      page.getByRole('status').getByText('Starlit Harbour: episode 7 done')
    ).toBeVisible()
    await expect(card.getByText(/Episode 8 of 12 is next/)).toBeVisible()
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(card.getByText(/Episode 7 of 12 is next/)).toBeVisible()
  })

  test('TC-SH-E02: add a manhwa with chapters and find it in the library', async ({ page }) => {
    await page.goto('/dashboard/watch')
    await page.getByRole('button', { name: 'Add', exact: true }).first().click()
    const dialog = page.getByRole('dialog', { name: 'Add to Watch & Read' })
    await dialog.getByLabel('Title').fill('Example Manhwa')
    await dialog.getByLabel('Kind').selectOption('manhwa')
    await dialog.getByLabel('Status').selectOption('active')
    await dialog.getByLabel('Chapters done').fill('12')
    await dialog.getByRole('button', { name: 'Add', exact: true }).click()
    await page.getByRole('tab', { name: /Library/ }).click()
    const row = page
      .getByRole('list', { name: 'Watch & Read library' })
      .getByRole('listitem')
      .filter({ hasText: 'Example Manhwa' })
    await expect(row.getByText('12 chapters')).toBeVisible()
    await expect(row.getByText('Watching / reading')).toBeVisible()
  })

  test('TC-SH-E03: Music shows Listen next suggestions and records a listen', async ({ page }) => {
    await page.goto('/dashboard/music')
    const card = page
      .getByRole('list', { name: 'Suggestions' })
      .getByRole('listitem')
      .filter({ hasText: 'Harbour Lights' })
    await expect(card.getByText(/On your Listen next list since/)).toBeVisible()
    await card.getByRole('button', { name: 'Listened today: Harbour Lights' }).click()
    await expect(
      page.getByRole('status').getByText('Harbour Lights: listened to today')
    ).toBeVisible()
    await page.getByRole('tab', { name: /Library/ }).click()
    await expect(
      page
        .getByRole('list', { name: 'Music library' })
        .getByRole('listitem')
        .filter({ hasText: 'Harbour Lights' })
        .getByText('Listened', { exact: true })
    ).toBeVisible()
  })
})

test.describe('Undo order and meal removal', () => {
  test('TC-SH-E04: undoing an older +1 after a newer one changes nothing; newest Undo steps back once', async ({
    page,
  }) => {
    await page.goto('/dashboard/watch')
    const card = page
      .getByRole('list', { name: 'Suggestions' })
      .getByRole('listitem')
      .filter({ hasText: 'Starlit Harbour' })
    const plus = card.getByRole('button', { name: '+1 episode: Starlit Harbour' })
    await plus.click()
    await expect(card.getByText(/Episode 8 of 12 is next/)).toBeVisible()
    await plus.click()
    await expect(card.getByText(/Episode 9 of 12 is next/)).toBeVisible()
    const toasts = page.getByRole('status').getByRole('button', { name: 'Undo' })
    await toasts.first().click() // the older step
    await expect(card.getByText(/Episode 9 of 12 is next/)).toBeVisible()
    await toasts.last().click() // the newest step
    await expect(card.getByText(/Episode 8 of 12 is next/)).toBeVisible()
  })

  test('TC-FD-E03: removing a linked meal takes it off the dish; Undo puts both back', async ({
    page,
  }) => {
    await page.goto('/dashboard/food')
    const counts = () =>
      page.evaluate(() => {
        const all = JSON.parse(localStorage.getItem('lifeos-demo-food-v1') ?? '[]') as {
          id: string
          timesHad: number
        }[]
        return all.find((e) => e.id === 'demo-food-4')?.timesHad
      })
    await page.getByRole('tab', { name: 'Meal log' }).click()
    await page.getByRole('button', { name: /^Remove Shakshuka on / }).click()
    await expect(page.getByRole('status').getByText('Removed Shakshuka')).toBeVisible()
    await expect.poll(counts).toBe(1)
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('button', { name: /^Remove Shakshuka on / })).toBeVisible()
    await expect.poll(counts).toBe(2)
  })
})
