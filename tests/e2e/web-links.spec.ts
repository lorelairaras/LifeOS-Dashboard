import { test, expect, type Page } from '@playwright/test'

// ============================================================
// TC-LINK-E — Only web addresses become links, also after a backup from someone else was restored.
// Made-up data only.
// ============================================================

const STAMP = '2026-12-01T00:00:00.000Z'
const BAD = 'javascript:alert(1)'

async function seed(page: Page) {
  await page.goto('/favicon.svg')
  await page.evaluate(
    ([bad, at]) => {
      const row = (id: string, more: object) => ({ id, createdAt: at, updatedAt: at, ...more })
      const job = (id: string, company: string, jobUrl: string) =>
        row(id, { company, role: 'Tester', status: 'saved', jobUrl })
      const project = (id: string, name: string, url: string) =>
        row(id, {
          name,
          status: 'idea',
          visibility: 'private',
          techStack: [],
          githubUrl: url,
          liveDemoUrl: url,
        })
      localStorage.clear()
      localStorage.setItem(
        'lifeos-demo-jobs-v1',
        JSON.stringify([job('a', 'Bad', bad), job('b', 'Good', 'https://example.com/job')])
      )
      localStorage.setItem(
        'lifeos-demo-projects-v1',
        JSON.stringify([project('c', 'Bad', bad), project('d', 'Good', 'https://example.com/app')])
      )
    },
    [BAD, STAMP]
  )
}

test('TC-LINK-E01: a link that is no web address is not shown', async ({ page }) => {
  await seed(page)
  await page.goto('/dashboard/jobs')
  await expect(page.getByRole('link', { name: 'Open job posting: Good' })).toBeVisible()
  await expect(page.locator('a[href^="javascript:"]')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Open job posting: Bad' })).toHaveCount(0)
  await page.goto('/dashboard/projects')
  await expect(page.getByRole('link', { name: 'Good live demo' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Bad live demo' })).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'Bad GitHub repository' })).toHaveCount(0)
})

test('TC-LINK-E02: the job form says which address is wrong', async ({ page }) => {
  await seed(page)
  await page.goto('/dashboard/jobs')
  await page.getByRole('button', { name: 'Edit application: Good' }).click()
  const address = page.getByLabel('Job URL')
  await address.fill('www.example.com')
  await address.press('Enter')
  await expect(page.getByText('URL must start with http:// or https://')).toBeVisible()
  await expect(address).toBeFocused()
  await address.fill('http://example.com/new')
  await address.press('Enter')
  await expect(page.getByText('URL must start with http:// or https://')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('link', { name: 'Open job posting: Good' })).toHaveAttribute(
    'href',
    'http://example.com/new'
  )
})

test('TC-LINK-E03: an odd address from before does not stop other changes', async ({ page }) => {
  await seed(page)
  await page.goto('/dashboard/jobs')
  await page.getByRole('button', { name: 'Edit application: Bad' }).click()
  await page.getByLabel('Role').fill('Lead')
  await page.getByLabel('Role').press('Enter')
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('lifeos-demo-jobs-v1')))
    .toContain('"role":"Lead"')
})

test('TC-LINK-E04: a project without an address, or with an odd one from before, can be saved', async ({
  page,
}) => {
  await seed(page)
  await page.evaluate(() => {
    const key = 'lifeos-demo-projects-v1'
    localStorage.setItem(key, localStorage.getItem(key)!.replaceAll('https://example.com/app', '#'))
  })
  await page.goto('/dashboard/projects')
  await page.getByRole('button', { name: 'Edit Good' }).click()
  await page.getByLabel('Project Name').fill('Better')
  await page.getByLabel('Project Name').press('Enter')
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('lifeos-demo-projects-v1')))
    .toContain('"name":"Better"')
  await page.goto('/dashboard/projects')
  await page.getByRole('button', { name: 'Edit Bad' }).click()
  await page.getByLabel('Project Name').fill('Odd')
  await page.getByLabel('Project Name').press('Enter')
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('lifeos-demo-projects-v1')))
    .toContain('"name":"Odd"')
})
