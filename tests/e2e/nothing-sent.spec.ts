import { test, expect, type BrowserContext, type Locator, type Page } from '@playwright/test'

// LIFE-NFR-001: nothing the person writes is sent anywhere. Every request of the browser is read
// while a made-up word is typed all over the app. Outside addresses are answered here, so no real
// site is contacted.
const WORD = 'Zebrafish7'
const PICTURE = 'https://pictures.example/a.png'

const SCREENS = [
  '',
  'today',
  'calendar',
  'tasks',
  'jobs',
  'projects',
  'goals',
  'prompts',
  'budget',
  'habits',
  'review',
  'food',
  'music',
  'watch',
  'library',
  'pages',
  'settings',
]

// Their text fields are in the dialog of the "add" button.
const WITH_DIALOG = [
  'tasks',
  'jobs',
  'projects',
  'goals',
  'prompts',
  'budget',
  'food',
  'music',
  'watch',
  'library',
]
// These two have only choices and buttons, no text field.
const NO_FIELDS = ['', 'settings']

interface Sent {
  url: string
  referer: string | undefined
}

/** Lists each request that leaves the site, sends something, or holds the typed word. */
async function watch(context: BrowserContext, home: string) {
  const sent: Sent[] = []
  context.on('request', async (r) => {
    const url = r.url()
    if (/^(data|blob):/.test(url)) return
    const mine = url.startsWith(home)
    const seen: Sent = { url, referer: undefined }
    const atOnce = !mine || r.method() !== 'GET' || (url + (r.postData() ?? '')).includes(WORD)
    if (atOnce) sent.push(seen)
    // The full list comes a moment later, with what the browser itself adds.
    const headers = await r.allHeaders().catch(() => r.headers())
    seen.referer = headers.referer
    if (!atOnce && JSON.stringify(headers).includes(WORD)) sent.push(seen)
  })
  context.on('page', (p) =>
    p.on('websocket', (s) => {
      if (new URL(s.url()).host !== new URL(home).host) sent.push({ url: s.url(), referer: '' })
    })
  )
  await context.route(
    (url) => !url.href.startsWith(home),
    (route) => route.fulfill({ status: 200, contentType: 'image/png', body: '' })
  )
  return sent
}

/** Types the word in every open text field of a part of the page, and presses Enter. */
async function typeEverywhere(part: Locator, enter = true) {
  const fields = part.locator(
    'input:visible:is(:not([type]), [type=text], [type=search], [type=url]), textarea:visible'
  )
  const count = await fields.count()
  let typed = 0
  for (let i = 0; i < count; i++) {
    const field = fields.nth(i)
    // Enter can add a record and redraw the list, so a field may be gone.
    if (!(await field.isEditable().catch(() => false))) continue
    const address = (await field.getAttribute('type')) === 'url'
    await field.fill(address ? `https://example.com/${WORD}` : WORD)
    if (enter) await field.press('Enter')
    typed++
  }
  return typed
}

const editor = (page: Page) => page.locator('.bn-editor[contenteditable="true"]')

test.describe('Nothing written is sent (LIFE-NFR-001)', () => {
  test('TC-PRIV-E01: typing on every screen sends nothing to anyone', async ({
    page,
    context,
    baseURL,
  }) => {
    test.setTimeout(120_000)
    const sent = await watch(context, baseURL!)
    for (const screen of SCREENS) {
      await page.goto(`/dashboard/${screen}`)
      await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible()
      let typed = await typeEverywhere(page.getByRole('main'))
      if (WITH_DIALOG.includes(screen)) {
        await page.goto(`/dashboard/${screen}`)
        await page
          .getByRole('main')
          .getByRole('button', { name: /^add\b/i })
          .first()
          .click()
        const dialog = page.getByRole('dialog')
        typed = await typeEverywhere(dialog, false)
        for (const number of await dialog.locator('input[type=number]:visible').all())
          await number.fill('7')
        for (const date of await dialog.locator('input[type=date]:visible').all())
          if (!(await date.inputValue())) await date.fill('2026-12-01')
        await dialog.locator('button[type=submit]').click()
        // Closed means saved: a refused form would test nothing.
        await expect(dialog).toHaveCount(0)
      }
      // Without this, a changed screen could make the test pass without typing anything.
      if (!NO_FIELDS.includes(screen)) expect(typed, screen).toBeGreaterThan(0)
      // Time for something that is sent a little later.
      await page.waitForTimeout(1500)
      expect(sent, screen).toEqual([])
    }
  })

  test('TC-PRIV-E02: a task, a page with a link, a search and a reload send nothing', async ({
    page,
    context,
    baseURL,
  }) => {
    const sent = await watch(context, baseURL!)
    await page.goto('/dashboard/tasks')
    await page
      .getByRole('button', { name: /add task/i })
      .first()
      .click()
    await page.getByRole('dialog').getByLabel(/title/i).fill(WORD)
    await page.getByRole('button', { name: /create task/i }).click()
    await expect(page.getByText(WORD).first()).toBeVisible()

    await page.goto('/dashboard/pages')
    await page.getByRole('button', { name: 'New page' }).first().click()
    await page.getByLabel('Page title').fill(WORD)
    await editor(page).click()
    await page.keyboard.type(`${WORD} https://example.com/${WORD} `)
    await page.reload()
    await expect(editor(page)).toContainText(WORD)
    // The library holds an outside address for its emoji, which must stay unused.
    await editor(page).click()
    await page.keyboard.type(':smi')
    await expect(
      page.locator('#bn-suggestion-menu button[aria-label]:visible').first()
    ).toBeVisible()
    await page.keyboard.press('Escape')

    await page.keyboard.press('Control+k')
    await page.getByRole('dialog', { name: 'Search' }).getByRole('combobox').fill(WORD)
    await expect(page.getByRole('option').filter({ hasText: WORD }).first()).toBeVisible()
    await page.waitForTimeout(1500)
    expect(sent).toEqual([])
  })

  test('TC-PRIV-E03: a picture with a web address contacts its site, without the LifeOS address', async ({
    page,
    context,
    baseURL,
  }) => {
    const sent = await watch(context, baseURL!)
    await page.goto('/favicon.svg')
    await page.evaluate(
      ([word, url]) => {
        const time = '2026-12-01T00:00:00.000Z'
        const content = [
          { type: 'paragraph', content: [{ type: 'text', text: word, styles: {} }] },
          { type: 'image', props: { url } },
        ]
        const row = { id: 'one', parentId: null, title: word, icon: null, content, contentMd: null }
        localStorage.setItem(
          'lifeos-demo-pages-v1',
          JSON.stringify([{ ...row, tags: [], position: 0, createdAt: time, updatedAt: time }])
        )
      },
      [WORD, PICTURE]
    )
    await page.goto('/dashboard/pages/one')
    await expect(page.locator(`.bn-editor img[src="${PICTURE}"]`)).toBeAttached()
    await expect.poll(() => sent.length).toBeGreaterThan(0)
    await page.waitForTimeout(500)
    for (const s of sent) expect(s).toEqual({ url: PICTURE, referer: undefined })
  })
})
