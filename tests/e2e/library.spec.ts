import { test, expect } from '@playwright/test'

// ============================================================
// TC-LIB-E — Link library (LIFE-LIB-001). Links use reserved example domains; nothing is opened.
// ============================================================

test.describe('Library', () => {
  test('TC-LIB-E01: add a link without a title; it uses the site name; delete and Undo', async ({
    page,
  }) => {
    await page.goto('/dashboard/library')
    await page.getByRole('button', { name: 'Add link' }).first().click()
    const dialog = page.getByRole('dialog', { name: 'Add link' })
    await dialog.getByLabel('Web address').fill('javascript:alert(1)')
    await dialog.getByRole('button', { name: 'Add link' }).click()
    await expect(dialog.getByText('Enter a web address')).toBeVisible()
    await dialog.getByLabel('Web address').fill('mailto:someone@example.org')
    await dialog.getByRole('button', { name: 'Add link' }).click()
    await expect(dialog.getByText('Enter a web address')).toBeVisible()
    await dialog.getByLabel('Web address').fill('docs.example.org/guide')
    await dialog.getByLabel('Collection').fill('Tools')
    await dialog.getByRole('button', { name: 'Add link' }).click()
    await expect(page.getByRole('status').getByText('Added docs.example.org')).toBeVisible()

    const tools = page.getByRole('region', { name: 'Tools' })
    const link = tools.getByRole('link', { name: /docs\.example\.org/ })
    await expect(link).toHaveAttribute('href', 'https://docs.example.org/guide')
    await expect(link).toHaveAttribute('target', '_blank')
    await expect(link).toHaveAttribute('rel', 'noopener noreferrer')

    await tools.getByRole('button', { name: 'Delete docs.example.org' }).click()
    await page.getByRole('alertdialog').getByRole('button', { name: 'Delete', exact: true }).click()
    await expect(tools.getByRole('link', { name: /docs\.example\.org/ })).toHaveCount(0)
    await page.getByRole('status').getByRole('button', { name: 'Undo' }).last().click()
    await expect(
      page.getByRole('region', { name: 'Tools' }).getByRole('link', { name: /docs\.example\.org/ })
    ).toBeVisible()
  })

  test('TC-LIB-E02: paste a Markdown list with headings; duplicates skipped; Undo removes all', async ({
    page,
  }) => {
    await page.goto('/dashboard/library')
    await page.getByRole('button', { name: 'Paste a list' }).first().click()
    const dialog = page.getByRole('dialog', { name: 'Paste a list' })
    await dialog
      .getByLabel('Paste links')
      .fill(
        [
          '▷ Fun Sites / Tools',
          '* [Pointless](https://pointless.example.org/) + [Daily](https://daily.example.org/) - New fun sites every day',
          '* [FMHY again](https://fmhy.net) - already saved',
          '▷ Games',
          '* [Web Games](https://games.example.org/) - Browser games',
          '* [Bad](javascript:alert(1))',
        ].join('\n')
      )
    await expect(dialog.getByRole('status')).toContainText('3 links found')
    await expect(dialog.getByRole('status')).toContainText('1 duplicate skipped')
    await dialog.getByRole('button', { name: 'Add 3 links' }).click()
    await expect(page.getByRole('status').getByText('Added 3 links')).toBeVisible()

    const fun = page.getByRole('region', { name: 'Fun Sites / Tools' })
    await expect(fun.getByRole('link')).toHaveCount(2)
    await expect(fun.getByText('New fun sites every day')).toHaveCount(2)
    await expect(
      page.getByRole('region', { name: 'Games' }).getByRole('link', { name: /Web Games/ })
    ).toBeVisible()

    await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
    await expect(page.getByRole('region', { name: 'Fun Sites / Tools' })).toHaveCount(0)
    await expect(page.getByRole('region', { name: 'Games' })).toHaveCount(0)
  })

  test('TC-LIB-E03: search, collection filter and favourites', async ({ page }) => {
    await page.goto('/dashboard/library')
    await page.getByRole('searchbox', { name: 'Search the library' }).fill('open-source')
    await expect(page.getByText('2 of 6 links')).toBeVisible()
    await expect(page.getByRole('link', { name: /F-Droid/ })).toBeVisible()
    await page.getByRole('searchbox', { name: 'Search the library' }).fill('')

    await page.getByLabel('Collection').selectOption('Reading and media')
    await expect(page.getByText('2 of 6 links')).toBeVisible()
    await page.getByLabel('Collection').selectOption('all')

    await page.getByRole('button', { name: 'Favourite OpenStreetMap' }).click()
    await page.getByRole('button', { name: 'Favourites', exact: true }).click()
    await expect(page.getByText('2 of 6 links')).toBeVisible()
    await expect(page.getByRole('link', { name: /OpenStreetMap/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /Internet Archive/ })).toHaveCount(0)
  })
})
