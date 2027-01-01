import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { readFileSync } from 'node:fs'

// TC-BACKUP-E — a password for the backup file (LIFE-BACKUP-001). Made-up data only.

const PASSWORD = 'seven quiet green lamps'
const tasks = (page: Page) =>
  page.evaluate(() => localStorage.getItem('lifeos-demo-tasks-v1') ?? '')

async function openForm(page: Page) {
  await page.getByRole('button', { name: 'Set a password' }).click()
  return page.getByRole('dialog', { name: 'Protect the backup' })
}

/** Saves one made-up task, downloads a protected backup and returns its path. */
async function protectedBackup(page: Page) {
  await page.goto('/dashboard/tasks')
  await expect(page.getByRole('heading', { name: 'Tasks', level: 1 })).toBeVisible()
  await page.evaluate(() => {
    const task = {
      id: 'made-up-1',
      title: 'Renew the made-up permit',
      status: 'todo',
      priority: 'high',
    }
    localStorage.setItem('lifeos-demo-tasks-v1', JSON.stringify([task]))
  })
  await page.goto('/dashboard/settings')
  const form = await openForm(page)
  await form.getByLabel('Password', { exact: true }).fill(PASSWORD)
  await form.getByLabel('Type it again').fill(PASSWORD)
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    form.getByRole('button', { name: 'Save protected backup' }).click(),
  ])
  await expect(form).toHaveCount(0)
  await expect(page.getByText('Protected backup downloaded.')).toBeVisible()
  expect(download.suggestedFilename()).toMatch(/^lifeos-backup-\d{4}-\d{2}-\d{2}-protected\.json$/)
  return download.path()
}

/** Starts saving a protected backup, with the work held back until `finish`. */
async function savingSlowly(page: Page, from: 'button' | 'checkbox' = 'button') {
  await page.goto('/dashboard/settings')
  await page.evaluate(() => {
    const held = new Promise((r) => document.addEventListener('finish-work', r))
    const real = crypto.subtle.encrypt.bind(crypto.subtle)
    crypto.subtle.encrypt = async (...a) => {
      await held
      document.body.dataset.worked = 'yes'
      return real(...a)
    }
  })
  const form = await openForm(page)
  const first = form.getByLabel('Password', { exact: true })
  await first.fill(PASSWORD)
  await form.getByLabel('Type it again').fill(PASSWORD)
  await form.getByLabel('Show the password').check()
  if (from === 'button') await form.getByRole('button', { name: 'Save protected backup' }).click()
  else await form.getByLabel('Show the password').press('Enter')
  await expect(form.getByRole('button', { name: 'Protecting' })).toBeVisible()
  const finish = () => page.evaluate(() => document.dispatchEvent(new Event('finish-work')))
  return { form, first, finish }
}

test.describe('Password for the backup (LIFE-BACKUP-001)', () => {
  test('TC-BACKUP-E01: a protected backup hides its content and restores with its password', async ({
    page,
  }) => {
    const file = await protectedBackup(page)
    expect(await tasks(page)).toContain('made-up permit')
    const text = readFileSync(file, 'utf8')
    for (const secret of ['permit', 'tasks', PASSWORD]) expect(text).not.toContain(secret)
    const kept = await page.evaluate(() =>
      JSON.stringify([{ ...localStorage }, { ...sessionStorage }])
    )
    expect(kept).not.toContain(PASSWORD)

    await page.getByRole('button', { name: 'Start blank' }).click()
    // The page opens again with the new data. A file chosen before that would be lost.
    const emptied = page.waitForEvent('load')
    await page.getByRole('alertdialog').getByRole('button', { name: 'Start blank' }).click()
    await emptied
    await expect.poll(() => tasks(page)).toBe('[]')

    await page.getByTestId('backup-file').setInputFiles(file)
    const ask = page.getByRole('dialog', { name: 'Open the protected backup' })
    await ask.getByLabel('Password', { exact: true }).fill(PASSWORD)
    await ask.getByLabel('Password', { exact: true }).press('Enter')
    const restored = page.waitForEvent('load')
    await page.getByRole('alertdialog').getByRole('button', { name: 'Restore' }).click()
    await restored
    await expect.poll(() => tasks(page)).toContain('made-up permit')
  })

  test('TC-BACKUP-E02: a short or mistyped password is refused before anything is saved', async ({
    page,
  }) => {
    let downloads = 0
    page.on('download', () => downloads++)
    await page.goto('/dashboard/settings')
    const form = await openForm(page)
    const first = form.getByLabel('Password', { exact: true })
    const again = form.getByLabel('Type it again')
    const save = form.getByRole('button', { name: 'Save protected backup' })
    await expect(form.getByText('cannot recover')).toBeVisible()

    await first.fill('fourteen chars')
    await again.fill('fourteen chars')
    await save.click()
    await expect(form.getByText('Use at least 15 characters.', { exact: true })).toBeVisible()
    await expect(first).toBeFocused()

    await first.fill(PASSWORD)
    await again.fill('seven quiet green lamp')
    await save.click()
    await expect(form.getByText('The two passwords are different.')).toBeVisible()
    await expect(again).toBeFocused()

    await expect(first).toHaveAttribute('type', 'password')
    await form.getByLabel('Show the password').check()
    await expect(first).toHaveAttribute('type', 'text')
    expect(downloads).toBe(0)
  })

  test('TC-BACKUP-E03: a wrong password changes nothing and can be tried again', async ({
    page,
  }) => {
    const file = await protectedBackup(page)
    const before = await tasks(page)
    const choose = page.getByRole('button', { name: 'Choose file' })
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), choose.click()])
    await chooser.setFiles(file)
    const ask = page.getByRole('dialog', { name: 'Open the protected backup' })
    const field = ask.getByLabel('Password', { exact: true })
    await field.fill('a different password')
    await ask.getByRole('button', { name: 'Open' }).click()
    await expect(ask.getByText('does not open this backup')).toBeVisible()
    await expect(field).toBeFocused()
    await expect(page.getByRole('alertdialog')).toHaveCount(0)
    expect(await tasks(page)).toBe(before)

    await field.fill(PASSWORD)
    await ask.getByRole('button', { name: 'Open' }).click()
    const confirm = page.getByRole('alertdialog')
    await confirm.getByRole('button', { name: 'Cancel' }).click()
    expect(await tasks(page)).toBe(before)
    await expect(choose).toBeFocused()
  })

  test('TC-BACKUP-E04: both forms fit a small screen and pass the accessibility checks', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    const file = await protectedBackup(page)
    const check = async (name: string) => {
      const box = await page.getByRole('dialog', { name }).boundingBox()
      expect(box!.x).toBeGreaterThanOrEqual(0)
      expect(box!.x + box!.width).toBeLessThanOrEqual(320)
      const { violations } = await new AxeBuilder({ page }).include('[role="dialog"]').analyze()
      expect(violations).toEqual([])
    }
    const form = await openForm(page)
    await form.getByRole('button', { name: 'Save protected backup' }).click()
    await expect(form.getByText('Use at least 15 characters.', { exact: true })).toBeVisible()
    await check('Protect the backup')
    await page.keyboard.press('Escape')
    await expect(page.getByRole('button', { name: 'Set a password' })).toBeFocused()
    await page.getByTestId('backup-file').setInputFiles(file)
    await check('Open the protected backup')
  })

  test('TC-BACKUP-E05: closing the form while it works saves nothing', async ({ page }) => {
    let downloads = 0
    page.on('download', () => downloads++)
    const { form, finish } = await savingSlowly(page)
    await page.keyboard.press('Escape')
    await expect(form).toHaveCount(0)
    await finish()
    await expect(page.locator('body')).toHaveAttribute('data-worked', 'yes')
    await page.waitForTimeout(500)
    expect(downloads).toBe(0)
  })

  test('TC-BACKUP-E06: the password cannot change, and focus stays, while the file is locked', async ({
    page,
  }) => {
    const { form, first, finish } = await savingSlowly(page)
    const busy = form.getByRole('button', { name: 'Protecting' })
    await expect(busy).toBeFocused()
    await first.click()
    await page.keyboard.type('changed')
    await expect(first).toHaveValue(PASSWORD)
    // Hidden again, so the browser does not remember it as ordinary text.
    await expect(first).toHaveAttribute('type', 'password')
    // A second press must not make a second file.
    let downloads = 0
    page.on('download', () => downloads++)
    await busy.dispatchEvent('click')
    await finish()
    await expect(form).toHaveCount(0)
    await page.waitForTimeout(500)
    expect(downloads).toBe(1)
  })

  test('TC-BACKUP-E10: focus stays when the form is sent from the checkbox', async ({ page }) => {
    const { form, finish } = await savingSlowly(page, 'checkbox')
    const show = form.getByLabel('Show the password')
    await expect(show).toBeFocused()
    await page.keyboard.press('Space')
    await expect(show).not.toBeChecked()
    await finish()
    await expect(form).toHaveCount(0)
  })

  test('TC-BACKUP-E07: a password that is easy to guess is refused', async ({ page }) => {
    await page.goto('/dashboard/settings')
    const form = await openForm(page)
    await form.getByLabel('Password', { exact: true }).fill('passwordpassword')
    await form.getByLabel('Type it again').fill('passwordpassword')
    await form.getByRole('button', { name: 'Save protected backup' }).click()
    await expect(form.getByText('easy to guess')).toBeVisible()
  })

  test('TC-BACKUP-E08: a file that is read late does not replace the form now open', async ({
    page,
  }) => {
    const file = await protectedBackup(page)
    await page.evaluate(() => {
      const held = new Promise((r) => document.addEventListener('finish-read', r))
      const real = File.prototype.text
      File.prototype.text = async function () {
        await held
        document.body.dataset.read = 'yes'
        return real.call(this)
      }
    })
    await page.getByTestId('backup-file').setInputFiles(file)
    const form = await openForm(page)
    await page.evaluate(() => document.dispatchEvent(new Event('finish-read')))
    await expect(page.locator('body')).toHaveAttribute('data-read', 'yes')
    await page.waitForTimeout(300)
    await expect(form).toBeVisible()
  })

  test('TC-BACKUP-E09: without encryption the ordinary backup is offered before any typing', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      Object.defineProperty(Crypto.prototype, 'subtle', { value: undefined })
    )
    await page.goto('/dashboard/settings')
    await page.getByRole('button', { name: 'Set a password' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'Download' })).toBeVisible()
    await expect(page.getByRole('dialog')).toHaveCount(0)
  })
})
