import { test, expect, type BrowserContext, type Page } from '@playwright/test'

// ============================================================
// TC-SAVE-E — Work must not disappear: two tabs, Undo and deleting (LIFE-SAVE-001).
// Made-up data only.
// ============================================================

const STAMP = '2026-12-01T00:00:00.000Z'
const key = (list: string) => `lifeos-demo-${list}-v1`
type Row = Record<string, unknown>

const text = (words: string) => [
  {
    type: 'paragraph',
    props: {},
    content: [{ type: 'text', text: words, styles: {} }],
    children: [],
  },
]
const pageRow = (id: string, position: number, more: Row = {}): Row => ({
  id,
  parentId: null,
  title: `Start ${id}`,
  icon: null,
  content: text(`Text of ${id}`),
  contentMd: null,
  tags: [],
  position,
  createdAt: STAMP,
  updatedAt: STAMP,
  ...more,
})

/** Fills this browser with made-up rows before the app reads anything. */
async function seed(page: Page, lists: Record<string, Row[]>) {
  await page.goto('/favicon.svg')
  await page.evaluate(
    (all) => {
      localStorage.clear()
      for (const [k, rows] of all) localStorage.setItem(k, JSON.stringify(rows))
    },
    Object.entries(lists).map(([n, rows]) => [key(n), rows] as const)
  )
}
const stored = (page: Page, list: string): Promise<Row[]> =>
  page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '[]') as Row[], key(list))
const row = async (page: Page, list: string, id: string) =>
  (await stored(page, list)).find((r) => r.id === id)

/** Holds back the browser's message about another tab's save, as a busy computer can. */
const holdMessages = (page: Page) =>
  page.addInitScript(() =>
    window.addEventListener('storage', (e) => e.stopImmediatePropagation(), true)
  )

const title = (page: Page) => page.getByLabel('Page title')
const editor = (page: Page) => page.getByTestId('page-editor').locator('[contenteditable=true]')
const openPage = async (page: Page, id: string) => {
  await page.goto(`/dashboard/pages/${id}`)
  await expect(title(page)).toBeVisible()
}

test.describe('Pages in two tabs', () => {
  test('TC-SAVE-E01: a change to one page keeps changes to other pages', async ({
    page,
    context,
  }) => {
    await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
    const other = await context.newPage()
    await openPage(page, 'p1')
    await openPage(other, 'p2')

    await title(page).fill('Renamed here')
    await expect.poll(async () => (await row(page, 'pages', 'p1'))?.title).toBe('Renamed here')
    await title(other).fill('Renamed there')
    await expect.poll(async () => (await row(page, 'pages', 'p2'))?.title).toBe('Renamed there')
    expect((await row(page, 'pages', 'p1'))?.title).toBe('Renamed here')
  })

  test('TC-SAVE-E02: a page added in one tab survives a change in the other', async ({
    page,
    context,
  }) => {
    await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
    const other = await context.newPage()
    await openPage(page, 'p1')
    await openPage(other, 'p2')

    await page.getByRole('button', { name: 'Add a sub-page' }).click()
    await title(page).fill('New sub-page')
    await expect
      .poll(async () => (await stored(page, 'pages')).map((p) => p.title))
      .toContain('New sub-page')
    await title(other).fill('Renamed there')
    await expect.poll(async () => (await row(page, 'pages', 'p2'))?.title).toBe('Renamed there')
    expect((await stored(page, 'pages')).map((p) => p.title)).toContain('New sub-page')
  })

  test('TC-SAVE-E03: the same page open twice shows new text and keeps both edits', async ({
    page,
    context,
  }) => {
    await seed(page, { pages: [pageRow('p1', 0)] })
    const other = await context.newPage()
    await openPage(page, 'p1')
    await openPage(other, 'p1')
    await expect(editor(other)).toContainText('Text of p1')

    await editor(page).getByText('Text of p1').click()
    await page.keyboard.press('End')
    await page.keyboard.type(' written here')
    await expect(editor(other)).toContainText('Text of p1 written here')

    await editor(other).getByText('written here').click()
    await other.keyboard.press('End')
    await other.keyboard.type(' and there')
    await expect
      .poll(async () => JSON.stringify((await row(page, 'pages', 'p1'))?.content))
      .toContain('Text of p1 written here and there')
  })

  test('TC-SAVE-E04: a new title is shown in the other tab and not changed back', async ({
    page,
    context,
  }) => {
    await seed(page, { pages: [pageRow('p1', 0)] })
    const other = await context.newPage()
    await openPage(page, 'p1')
    await openPage(other, 'p1')
    await title(page).fill('Renamed here')
    await expect(title(other)).toHaveValue('Renamed here')
    // Longer than the pause before a title is saved.
    await other.waitForTimeout(700)
    expect((await row(page, 'pages', 'p1'))?.title).toBe('Renamed here')
  })

  test('TC-SAVE-E05: a late message from the browser does not lose a page change', async ({
    page,
    context,
  }) => {
    await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
    const other = await context.newPage()
    await holdMessages(other)
    await openPage(page, 'p1')
    await openPage(other, 'p2')
    await title(page).fill('Renamed here')
    await expect.poll(async () => (await row(page, 'pages', 'p1'))?.title).toBe('Renamed here')
    await title(other).fill('Renamed there')
    await expect.poll(async () => (await row(page, 'pages', 'p2'))?.title).toBe('Renamed there')
    expect((await row(page, 'pages', 'p1'))?.title).toBe('Renamed here')
  })
})

test('TC-SAVE-E06: words typed just before deleting a page come back with Undo', async ({
  page,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  // The half-second pause before a save is made very long, so the deletion always comes first.
  await page.addInitScript(() => {
    const wait = window.setTimeout.bind(window)
    window.setTimeout = ((f: TimerHandler, ms?: number, ...rest: unknown[]) =>
      wait(f, ms === 500 ? 60_000 : ms, ...rest)) as typeof window.setTimeout
  })
  await openPage(page, 'p1')
  await editor(page).getByText('Text of p1').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' last words')
  await page.getByRole('button', { name: 'Delete page' }).click()
  await page
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Delete/ })
    .click()
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click()
  await expect(editor(page)).toContainText('Text of p1 last words')
  expect(JSON.stringify((await row(page, 'pages', 'p1'))?.content)).toContain('last words')
})

test('TC-SAVE-E07: the focus and the reflection of one day are both kept', async ({
  page,
  context,
}) => {
  await seed(page, { 'today-notes': [] })
  const other = await context.newPage()
  await page.goto('/dashboard/today')
  await other.goto('/dashboard/today')
  await expect(other.locator('#today-focus')).toBeVisible()

  await page.locator('#today-reflection-input').fill('Reflection from here')
  await expect(other.locator('#today-reflection-input')).toHaveValue('Reflection from here')
  await other.locator('#today-focus').fill('Focus from there')
  await expect(page.locator('#today-focus')).toHaveValue('Focus from there')
  const [note] = await stored(page, 'today-notes')
  expect(note).toMatchObject({ focus: 'Focus from there', reflection: 'Reflection from here' })
})

const base = { id: 'r1', createdAt: STAMP, updatedAt: STAMP }
const shelf = {
  ...base,
  title: 'Item one',
  creator: '',
  genre: '',
  status: 'want',
  progress: 0,
  total: null,
  rating: null,
  lastTouched: null,
  where: '',
  tags: [],
  notes: '',
}
const DIALOGS = [
  {
    name: 'prompts',
    path: 'prompts',
    row: { ...base, title: 'Item one', body: 'Body', category: 'other', tags: [] },
    edit: 'Edit prompt: Item one',
    mine: { label: 'Title', field: 'title' },
    theirs: { label: 'Use Case', field: 'useCase' },
  },
  {
    name: 'budget',
    path: 'budget',
    row: {
      ...base,
      title: 'Item one',
      amount: 5,
      type: 'expense',
      category: 'Food',
      date: '2026-12-01',
    },
    edit: 'Edit entry: Item one',
    mine: { label: 'Title', field: 'title' },
    theirs: { label: 'Notes', field: 'notes' },
  },
  {
    name: 'food',
    path: 'food',
    list: 'Favourites',
    row: {
      ...base,
      name: 'Item one',
      kind: 'dish',
      cuisine: '',
      status: 'tried',
      rating: null,
      timesHad: 1,
      lastHad: null,
      where: '',
      tags: [],
      notes: '',
    },
    edit: 'Edit Item one',
    mine: { label: 'Name', field: 'name' },
    theirs: { label: 'Notes', field: 'notes' },
  },
  {
    name: 'links',
    path: 'library',
    row: {
      ...base,
      title: 'Item one',
      url: 'https://example.test/one',
      description: '',
      collection: '',
      tags: [],
      notes: '',
      favourite: false,
      visited: false,
    },
    edit: 'Edit Item one',
    mine: { label: 'Title', field: 'title' },
    theirs: { label: 'Notes', field: 'notes' },
  },
  {
    name: 'music',
    path: 'music',
    list: 'Library',
    row: { ...shelf, kind: 'album' },
    edit: 'Edit Item one',
    mine: { label: 'Title', field: 'title' },
    theirs: { label: 'Notes', field: 'notes' },
  },
]

test.describe('Dialog forms in two tabs', () => {
  const open = async (page: Page, d: (typeof DIALOGS)[number]) => {
    await page.goto(`/dashboard/${d.path}`)
    if (d.list) await page.getByRole('tab', { name: d.list }).click()
    await page.getByRole('button', { name: d.edit, exact: true }).first().click()
    await expect(page.getByRole('dialog')).toBeVisible()
  }
  const field = (page: Page, label: string) => page.getByRole('dialog').getByLabel(label).first()
  const save = (page: Page) =>
    page.getByRole('dialog').getByRole('button', { name: /^Save/ }).click()

  for (const d of DIALOGS) {
    test(`TC-SAVE-E08 ${d.name}: a save keeps a field changed in the other tab`, async ({
      page,
      context,
    }) => {
      await seed(page, { [d.name]: [d.row] })
      const other = await context.newPage()
      await open(page, d)
      await open(other, d)
      await field(other, d.theirs.label).fill('Changed there')
      await save(other)
      await expect(other.getByRole('dialog')).toHaveCount(0)
      await field(page, d.mine.label).fill('Changed here')
      await save(page)
      await expect(page.getByRole('dialog')).toHaveCount(0)
      expect(await row(page, d.name, 'r1')).toMatchObject({
        [d.mine.field]: 'Changed here',
        [d.theirs.field]: 'Changed there',
      })
    })
  }

  test('TC-SAVE-E09: when both tabs change one field, the app says so and can bring the other back', async ({
    page,
    context,
  }) => {
    const [d] = DIALOGS
    await seed(page, { prompts: [d.row] })
    const other = await context.newPage()
    await open(page, d)
    await open(other, d)
    await field(other, 'Title').fill('Changed there')
    await save(other)
    await expect(other.getByRole('dialog')).toHaveCount(0)
    await field(page, 'Title').fill('Changed here')
    await field(page, 'Use Case').fill('Only written here')
    await save(page)
    await expect(page.getByText('Also changed elsewhere: title')).toBeVisible()
    await page.getByRole('button', { name: 'Use the other version' }).click()
    await expect.poll(async () => (await row(page, 'prompts', 'r1'))?.title).toBe('Changed there')
    // Only the field changed in both places goes back.
    expect((await row(page, 'prompts', 'r1'))?.useCase).toBe('Only written here')
  })

  test('TC-SAVE-E10: a form stays open when its record was deleted in the other tab', async ({
    page,
    context,
  }) => {
    const [d] = DIALOGS
    await seed(page, { prompts: [d.row] })
    const other = await context.newPage()
    await open(page, d)
    await field(page, 'Title').fill('Long work here')
    await other.goto('/dashboard/prompts')
    await other.getByRole('button', { name: 'Delete prompt: Item one' }).click()
    await other
      .getByRole('alertdialog')
      .getByRole('button', { name: /^Delete/ })
      .click()
    await expect.poll(async () => (await stored(other, 'prompts')).length).toBe(0)
    await save(page)
    await expect(page.getByRole('dialog').getByRole('alert')).toContainText('was deleted')
    await expect(field(page, 'Title')).toHaveValue('Long work here')
  })
})

const PANELS = [
  { path: 'tasks?open=demo-task-1', saved: 'Title', later: 'Notes' },
  { path: 'jobs?open=demo-job-1', saved: 'Role', later: 'Notes' },
  { path: 'projects?open=demo-proj-1', saved: 'Project Name', later: 'Key Features' },
]
test.describe('Side panels', () => {
  const field = (page: Page, label: string) => page.getByRole('dialog').getByLabel(label)
  const save = (page: Page) => page.getByRole('button', { name: 'Save Changes' }).click()
  const undo = (page: Page) =>
    page.getByRole('status').getByRole('button', { name: 'Undo' }).click()

  for (const p of PANELS) {
    test(`TC-SAVE-E11 ${p.path.split('?')[0]}: Undo keeps words typed after the save`, async ({
      page,
    }) => {
      await page.goto(`/dashboard/${p.path}`)
      const before = await field(page, p.saved).inputValue()
      await field(page, p.saved).fill('Saved and undone')
      await save(page)
      await field(page, p.later).fill('Typed after the save')
      await undo(page)
      await expect(field(page, p.saved)).toHaveValue(before)
      await expect(field(page, p.later)).toHaveValue('Typed after the save')
      // The kept words are still an edit, so the next save stores them.
      await save(page)
      await page.reload()
      await expect(field(page, p.saved)).toHaveValue(before)
      await expect(field(page, p.later)).toHaveValue('Typed after the save')
    })
  }

  test('TC-SAVE-E12 goals: Undo keeps words typed after the save', async ({ page }) => {
    const goal = {
      ...base,
      title: 'Item one',
      why: '',
      period: 'year',
      status: 'active',
      targetDate: null,
      taskIds: [],
      projectIds: [],
    }
    await seed(page, { goals: [goal] })
    await page.goto('/dashboard/goals?open=r1')
    await field(page, 'Goal').fill('Saved and undone')
    await save(page)
    await field(page, 'Why it matters').fill('Typed after the save')
    await undo(page)
    await expect(field(page, 'Goal')).toHaveValue('Item one')
    await expect(field(page, 'Why it matters')).toHaveValue('Typed after the save')
  })

  test('TC-SAVE-E13: a late message from the browser does not lose another record', async ({
    page,
    context,
  }) => {
    await page.goto('/dashboard/tasks?open=demo-task-1')
    const other = await context.newPage()
    await holdMessages(other)
    await other.goto('/dashboard/tasks?open=demo-task-2')
    await field(page, 'Title').fill('Changed here')
    await save(page)
    await expect
      .poll(async () => (await row(page, 'tasks', 'demo-task-1'))?.title)
      .toBe('Changed here')
    await field(other, 'Title').fill('Changed there')
    await save(other)
    await expect
      .poll(async () => (await row(page, 'tasks', 'demo-task-2'))?.title)
      .toBe('Changed there')
    expect((await row(page, 'tasks', 'demo-task-1'))?.title).toBe('Changed here')
  })
})

test('TC-SAVE-E14: closing the weekly review keeps an answer changed in the other tab', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard/review')
  const other = await context.newPage()
  await other.goto('/dashboard/review')
  await expect(other.locator('#next-focus')).toBeVisible()
  const close = (p: Page) => p.getByRole('button', { name: 'Save weekly review' }).click()
  await page.locator('#what-worked').fill('Worked, from here')
  await close(page)
  await other.locator('#next-focus').fill('Focus, from there')
  await close(other)
  const saved = await page.evaluate(() => [
    localStorage.getItem('lifeos:weekly-worked'),
    localStorage.getItem('lifeos:next-week-focus'),
  ])
  expect(saved).toEqual(['Worked, from here', 'Focus, from there'])
})

test('TC-SAVE-E32: weekly answers from the other tab can be taken, and that can be undone', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard/review')
  const other = await context.newPage()
  await holdMessages(other)
  await other.goto('/dashboard/review')
  await expect(other.locator('#next-focus')).toBeVisible()
  const close = (p: Page) => p.getByRole('button', { name: 'Save weekly review' }).click()
  await page.locator('#next-focus').fill('From here')
  await close(page)
  await other.locator('#next-focus').fill('From there')
  await close(other)
  const saved = () => page.evaluate(() => localStorage.getItem('lifeos:next-week-focus'))
  await expect.poll(saved).toBe('From there')
  await other.getByRole('button', { name: 'Use the other version' }).press('Enter')
  await expect.poll(saved).toBe('From here')
  await other
    .getByText('Showing the other version')
    .locator('..')
    .getByRole('button', { name: 'Undo' })
    .press('Enter')
  await expect.poll(saved).toBe('From there')
})

test('TC-SAVE-E15: both tabs typing in one page at once: the app says so and can bring the other text back', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0)] })
  const other = await context.newPage()
  // Saving waits until this tab is told to, so both tabs have unsaved words at the same time.
  await other.addInitScript(() => {
    const wait = window.setTimeout.bind(window)
    window.setTimeout = ((f: TimerHandler, ms?: number, ...rest: unknown[]) =>
      wait(f, ms === 500 ? 4000 : ms, ...rest)) as typeof window.setTimeout
  })
  await openPage(page, 'p1')
  await openPage(other, 'p1')
  await editor(other).getByText('Text of p1').click()
  await other.keyboard.press('End')
  await other.keyboard.type(' typed there')
  await editor(page).getByText('Text of p1').click()
  await page.keyboard.press('End')
  await page.keyboard.type(' typed here')
  const saved = async () => JSON.stringify((await row(page, 'pages', 'p1'))?.content)
  await expect.poll(saved).toContain('typed here')
  await expect(editor(other)).toContainText('typed there')

  await expect.poll(saved, { timeout: 8000 }).toContain('typed there')
  await expect(other.getByText('also changed in another tab')).toBeVisible()
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect(editor(other)).toContainText('Text of p1 typed here')
  await expect.poll(saved).toContain('typed here')
})

test('TC-SAVE-E16: a side panel keeps typed words when its record is deleted in the other tab', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard/tasks?open=demo-task-1')
  const title = page.getByRole('dialog').getByLabel('Title')
  const name = await title.inputValue()
  await page.getByRole('dialog').getByLabel('Notes').fill('Long work here')
  const other = await context.newPage()
  await other.goto('/dashboard/tasks')
  await other
    .getByRole('button', { name: `Delete task: ${name}` })
    .first()
    .click()
  await other
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Delete/ })
    .click()
  await expect(page.getByRole('dialog').getByRole('alert')).toContainText('was deleted')
  await expect(page.getByRole('dialog').getByLabel('Notes')).toHaveValue('Long work here')
})

// ---- Found by the separate review ----

const openTwice = async (page: Page, context: BrowserContext, hold = false) => {
  const other = await context.newPage()
  if (hold) await holdMessages(other)
  await openPage(page, 'p1')
  await openPage(other, 'p1')
  await expect(editor(page)).toContainText('Text of p1')
  await expect(editor(other)).toContainText('Text of p1')
  return other
}
const typeAtEndOf = async (page: Page, words: string, typed: string) => {
  await editor(page).getByText(words).click()
  await page.keyboard.press('End')
  await page.keyboard.type(typed)
}
const contentOf = async (page: Page) => JSON.stringify((await row(page, 'pages', 'p1'))?.content)

test('TC-SAVE-E17: a page deleted in the other tab while typing keeps the words and can be restored', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context)
  await other.getByRole('button', { name: 'Delete page' }).click()
  await typeAtEndOf(page, 'Text of p1', ' last words')
  await other
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Delete/ })
    .click()
  await expect(page.getByRole('alert')).toContainText('was deleted')
  await expect(editor(page)).toContainText('last words')
  await page.keyboard.type(' and more')
  await page.getByRole('button', { name: 'Restore this page' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 last words and more')
  await expect(page.getByRole('button', { name: 'Restore this page' })).toHaveCount(0)
})

test('TC-SAVE-E18: Ctrl+Z in the editor never removes words written in the other tab', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0)] })
  const other = await openTwice(page, context)
  await typeAtEndOf(other, 'Text of p1', ' mine')
  await expect(editor(page)).toContainText('Text of p1 mine')
  await typeAtEndOf(page, 'Text of p1 mine', ' WORK FROM HERE')
  await expect(editor(other)).toContainText('WORK FROM HERE')
  await other.keyboard.press('Control+z')
  await other.waitForTimeout(900) // longer than the pause before a save
  expect(await contentOf(page)).toContain('WORK FROM HERE')
  await expect(editor(other)).toContainText('WORK FROM HERE')
})

test('TC-SAVE-E19: words from the other tab do not move the cursor', async ({ page, context }) => {
  await seed(page, {
    pages: [
      pageRow('p1', 0, { content: [...text('Alpha'), ...text('Beta'), ...text('Text of p1')] }),
    ],
  })
  const other = await openTwice(page, context)
  await typeAtEndOf(other, 'Alpha', ' one')
  await expect(editor(page)).toContainText('Alpha one')
  await typeAtEndOf(page, 'Text of p1', ' x')
  await expect(editor(other)).toContainText('Text of p1 x')
  await other.keyboard.type(' two')
  await expect(editor(other)).toContainText('Alpha one two')
  await expect.poll(() => contentOf(page)).toContain('Alpha one two')
  // Also when the very paragraph being written in changes.
  await typeAtEndOf(page, 'Alpha one two', '!')
  await expect(editor(other)).toContainText('Alpha one two!')
  await other.keyboard.type('?')
  await expect(editor(other)).toContainText(/Alpha one two(\?!|!\?)/)
})

test('TC-SAVE-E20: a daily note written in both tabs with a late message can be brought back', async ({
  page,
  context,
}) => {
  await seed(page, { 'today-notes': [] })
  const other = await context.newPage()
  await holdMessages(other)
  await page.goto('/dashboard/today')
  await other.goto('/dashboard/today')
  await expect(other.locator('#today-reflection-input')).toBeVisible()
  await page.locator('#today-reflection-input').fill('A long reflection from here')
  await other.locator('#today-reflection-input').pressSequentially('B')
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect(other.locator('#today-reflection-input')).toHaveValue('A long reflection from here')
  expect((await stored(page, 'today-notes'))[0].reflection).toBe('A long reflection from here')
})

test('TC-SAVE-E21: tags added in both tabs are both kept', async ({ page, context }) => {
  await seed(page, { pages: [pageRow('p1', 0)] })
  const other = await openTwice(page, context, true)
  const addTag = async (p: Page, tag: string) => {
    await p.getByLabel('Add a tag').fill(tag)
    await p.getByLabel('Add a tag').press('Enter')
  }
  await addTag(page, 'from-here')
  await expect.poll(async () => (await row(page, 'pages', 'p1'))?.tags).toEqual(['from-here'])
  await addTag(other, 'from-there')
  await expect
    .poll(async () => (await row(page, 'pages', 'p1'))?.tags)
    .toEqual(['from-here', 'from-there'])
})

test.describe('A browser with no room left', () => {
  /** Refuses to store lists while `full` is set in the page, as a full browser does. */
  const canFill = (page: Page) =>
    page.addInitScript(() => {
      const w = window as Window & { full?: boolean }
      const setItem = Storage.prototype.setItem
      Storage.prototype.setItem = function (k: string, v: string) {
        if (w.full && k.startsWith('lifeos-demo-'))
          throw new DOMException('full', 'QuotaExceededError')
        setItem.call(this, k, v)
      }
    })
  const setFull = (page: Page, full: boolean) =>
    page.evaluate((f) => {
      ;(window as Window & { full?: boolean }).full = f
    }, full)
  const title = (page: Page) => page.getByRole('dialog').getByLabel('Title')
  const save = (page: Page) => page.getByRole('button', { name: 'Save Changes' }).click()

  test('TC-SAVE-E22: a save refused earlier never replaces a newer one, and is offered back', async ({
    page,
    context,
  }) => {
    await canFill(page)
    await page.goto('/dashboard/tasks?open=demo-task-1')
    const other = await context.newPage()
    await other.goto('/dashboard/tasks?open=demo-task-1')
    await setFull(page, true)
    await title(page).fill('Refused here')
    await save(page)
    await title(other).fill('Newer there')
    await save(other)
    const now = async () => (await row(page, 'tasks', 'demo-task-1'))?.title
    await expect.poll(now).toBe('Newer there')
    await setFull(page, false)
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect(page.getByText('could not be stored')).toBeVisible()
    expect(await now()).toBe('Newer there')
    await page.getByRole('button', { name: 'Use my version' }).click()
    await expect.poll(now).toBe('Refused here')
  })

  test('TC-SAVE-E23: a refused save is not called saved, is in the backup, and is stored once there is room', async ({
    page,
  }) => {
    await canFill(page)
    await page.goto('/dashboard/tasks?open=demo-task-1')
    await setFull(page, true)
    await title(page).fill('Refused work')
    await save(page)
    await expect(page.getByRole('status').getByText('Not stored yet')).toBeVisible()
    await expect(page.getByText('Changes saved')).toHaveCount(0)
    // Moves inside the app on every screen size; loading the address afresh would drop the change.
    await page.evaluate(() => {
      history.pushState({}, '', '/dashboard/settings')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    const file = page.waitForEvent('download')
    await page
      .getByRole('button', { name: /download/i })
      .first()
      .click()
    const parts: Buffer[] = []
    for await (const part of await (await file).createReadStream()) parts.push(part as Buffer)
    expect(Buffer.concat(parts).toString()).toContain('Refused work')

    expect((await row(page, 'tasks', 'demo-task-1'))?.title).not.toBe('Refused work')
    await setFull(page, false)
    await page.evaluate(() => window.dispatchEvent(new Event('focus')))
    await expect
      .poll(async () => (await row(page, 'tasks', 'demo-task-1'))?.title)
      .toBe('Refused work')
  })

  test('TC-SAVE-E30: closing right after typing warns when the words could not be stored', async ({
    page,
  }) => {
    await canFill(page)
    await seed(page, { pages: [pageRow('p1', 0)] })
    await openPage(page, 'p1')
    await expect(editor(page)).toContainText('Text of p1')
    // Whether the browser would ask before closing, at this very moment.
    const asks = () =>
      page.evaluate(() => {
        const e = new Event('beforeunload', { cancelable: true })
        window.dispatchEvent(e)
        return e.defaultPrevented
      })
    expect(await asks()).toBe(false)
    await setFull(page, true)
    await editor(page).evaluate(async (el) => {
      // Closed 50 ms after typing, before the usual half-second save.
      ;(el as HTMLElement).focus()
      document.execCommand('insertText', false, 'last words ')
      await new Promise((done) => setTimeout(done, 50))
      const e = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(e)
      document.title = `asked: ${e.defaultPrevented}`
    })
    await expect(page).toHaveTitle('asked: true')
  })

  test('TC-SAVE-E31: several refused edits are offered back together, and that can be undone', async ({
    page,
    context,
  }) => {
    await canFill(page)
    const all = ['r1', 'r2', 'r3', 'r4', 'r5']
    const [d] = DIALOGS
    await seed(page, { prompts: all.map((id) => ({ ...d.row, id, title: `Item ${id}` })) })
    await page.goto('/dashboard/prompts')
    await setFull(page, true)
    for (const id of all) {
      await page
        .getByRole('button', { name: `Edit prompt: Item ${id}`, exact: true })
        .press('Enter')
      const dialog = page.getByRole('dialog')
      await dialog.getByLabel('Title').first().fill(`Refused ${id}`)
      await dialog.getByRole('button', { name: /^Save/ }).press('Enter')
      await expect(dialog).toHaveCount(0)
    }
    const other = await context.newPage()
    await other.goto('/favicon.svg')
    await other.evaluate((k) => {
      const rows = JSON.parse(localStorage.getItem(k) ?? '[]') as { id: string; title: string }[]
      localStorage.setItem(k, JSON.stringify(rows.map((r) => ({ ...r, title: `Newer ${r.id}` }))))
    }, key('prompts'))
    const titles = async () => (await stored(page, 'prompts')).map((r) => r.title)
    const offer = page.getByRole('button', { name: 'Use my version' })
    await expect(offer).toHaveCount(1)
    await setFull(page, false)
    await offer.press('Enter')
    await expect.poll(titles).toEqual(all.map((id) => `Refused ${id}`))
    await page
      .getByText('Using your version')
      .locator('..')
      .getByRole('button', { name: 'Undo' })
      .press('Enter')
    await expect.poll(titles).toEqual(all.map((id) => `Newer ${id}`))
  })
})

test('TC-SAVE-E24: ticking a habit in both tabs with a late message counts once', async ({
  page,
  context,
}) => {
  await seed(page, { habits: [{ ...base, name: 'Stretch' }], 'habit-checks': [] })
  const other = await context.newPage()
  await holdMessages(other)
  await page.goto('/dashboard/today')
  await other.goto('/dashboard/today')
  const tick = (p: Page) =>
    p
      .getByRole('button', { name: /Stretch/ })
      .first()
      .click()
  await expect(other.getByRole('button', { name: /Stretch/ }).first()).toBeVisible()
  await tick(page)
  await expect.poll(async () => (await stored(page, 'habit-checks')).length).toBe(1)
  await tick(other)
  await other.waitForTimeout(300)
  expect((await stored(page, 'habit-checks')).length).toBe(1)
})

// ---- Found by the second separate review ----

const table = (rows: string[][], id = 'tbl') => ({
  id,
  type: 'table',
  props: {},
  content: {
    type: 'tableContent',
    columnWidths: rows[0].map(() => null),
    rows: rows.map((cells) => ({
      cells: cells.map((c) => (c ? [{ type: 'text', text: c, styles: {} }] : [])),
    })),
  },
  children: [],
})
/** The words of every table on the stored page, row by row. */
const tablesOf = async (page: Page) => {
  type Cell = { content?: { text: string }[] } | { text: string }[]
  const blocks = (await row(page, 'pages', 'p1'))?.content as {
    type: string
    content: { rows: { cells: Cell[] }[] }
  }[]
  return blocks
    .filter((b) => b.type === 'table')
    .map((b) =>
      b.content.rows.map((r) =>
        r.cells.map((c) => (Array.isArray(c) ? c : (c.content ?? [])).map((x) => x.text).join(''))
      )
    )
}

test('TC-SAVE-E25: tables changed in several places in the other tab arrive whole', async ({
  page,
  context,
}) => {
  const versions = [
    [
      ['', ''],
      ['', ''],
    ],
    [
      ['Milk', 'Swim'],
      ['Eggs', ''],
    ],
    [
      ['MonMilk', 'Swims'],
      ['Eggs', 'Run'],
      ['New', 'row'],
    ],
    [
      ['Mon', 'Sw', 'Extra'],
      ['Eg', 'R', ''],
      ['Ne', 'w', 'x'],
    ],
    [['Only', 'this']],
  ]
  await seed(page, {
    pages: [
      pageRow('p1', 0, { content: [...text('Text of p1'), table(versions[0]), ...text('End')] }),
    ],
  })
  await openPage(page, 'p1')
  await expect(editor(page)).toContainText('Text of p1')
  const other = await context.newPage()
  await other.goto('/favicon.svg')
  for (const [i, version] of versions.slice(1).entries()) {
    // The other tab saves the whole page with several differences at once.
    await other.evaluate(
      ([k, block]) => {
        const pages = JSON.parse(localStorage.getItem(k as string) ?? '[]') as {
          content: { type: string }[]
        }[]
        pages[0].content = pages[0].content.map((b) => (b.type === 'table' ? (block as never) : b))
        localStorage.setItem(k as string, JSON.stringify(pages))
      },
      [key('pages'), table(version)] as const
    )
    await expect(editor(page)).toContainText(version[0].join(''))
    // Typing here saves what this editor shows, so any damage would be stored.
    await typeAtEndOf(page, 'Text of p1', ` ${i}`)
    await expect.poll(() => contentOf(page)).toContain(` ${i}`)
    expect(await tablesOf(page)).toEqual([version])
  }
})

test('TC-SAVE-E26: the offer to get the other version back is not pushed out by other messages', async ({
  page,
  context,
}) => {
  const [d] = DIALOGS
  const more = ['r2', 'r3', 'r4', 'r5'].map((id) => ({ ...d.row, id, title: `Item ${id}` }))
  await seed(page, { prompts: [d.row, ...more] })
  const other = await context.newPage()
  const edit = async (p: Page, name: string, to: string) => {
    // By keyboard: a mouse left over a message pauses it, and it would then cover the next button.
    await p.getByRole('button', { name: `Edit prompt: ${name}`, exact: true }).press('Enter')
    await p.getByRole('dialog').getByLabel('Title').first().fill(to)
  }
  const save = async (p: Page) => {
    await p.getByRole('dialog').getByRole('button', { name: /^Save/ }).press('Enter')
    await expect(p.getByRole('dialog')).toHaveCount(0)
  }
  await page.goto('/dashboard/prompts')
  await other.goto('/dashboard/prompts')
  await edit(page, 'Item one', 'Changed here')
  await edit(other, 'Item one', 'Changed there')
  await save(other)
  await save(page)
  for (const r of more) {
    await edit(page, r.title, `${r.title} new`)
    await save(page)
  }
  // Ordinary messages close after 6 seconds; this one has no time limit.
  await page.waitForTimeout(6500)
  await page.getByRole('button', { name: 'Use the other version' }).press('Enter')
  await expect.poll(async () => (await row(page, 'prompts', 'r1'))?.title).toBe('Changed there')
})

test('TC-SAVE-E27: Undo after taking the other version of a page never removes later words', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0)] })
  const other = await openTwice(page, context, true)
  await typeAtEndOf(page, 'Text of p1', ' HERE')
  await expect.poll(() => contentOf(page)).toContain(' HERE')
  await typeAtEndOf(other, 'Text of p1', ' THERE')
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect(editor(other)).toContainText('Text of p1 HERE')
  await typeAtEndOf(other, 'Text of p1 HERE', ' LATER')
  await expect.poll(() => contentOf(page)).toContain(' LATER')
  await other.getByRole('button', { name: 'Undo' }).click()
  await expect(other.getByText('Not undone')).toBeVisible()
  expect(await contentOf(page)).toContain('Text of p1 HERE LATER')
})

test('TC-SAVE-E28: taking the other version of a daily note can be undone', async ({
  page,
  context,
}) => {
  await seed(page, { 'today-notes': [] })
  const other = await context.newPage()
  await holdMessages(other)
  await page.goto('/dashboard/today')
  await other.goto('/dashboard/today')
  const note = other.locator('#today-reflection-input')
  await expect(note).toBeVisible()
  await page.locator('#today-reflection-input').fill('Short')
  await note.pressSequentially('A long reflection')
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect(note).toHaveValue('Short')
  await other.getByRole('button', { name: 'Undo' }).click()
  await expect(note).toHaveValue('A long reflection')
})

test('TC-SAVE-E29: leaving a page deleted in the other tab offers its unsaved words back', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context)
  await other.getByRole('button', { name: 'Delete page' }).click()
  await other
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Delete/ })
    .click()
  await expect(page.getByRole('alert')).toContainText('was deleted')
  await typeAtEndOf(page, 'Text of p1', ' only here')
  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'Pages' })
    .click()
  await page.getByRole('button', { name: 'Restore the page' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 only here')
})

// ---- Found by the third separate review ----

const deletePageIn = async (p: Page) => {
  await p.getByRole('button', { name: 'Delete page' }).click()
  await p
    .getByRole('alertdialog')
    .getByRole('button', { name: /^Delete/ })
    .click()
}
const toPages = (p: Page) =>
  p.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link', { name: 'Pages' }).click()

test('TC-SAVE-E33: words offered back after leaving a deleted page are kept when the page is already back', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context)
  await deletePageIn(other)
  await expect(page.getByRole('alert')).toContainText('was deleted')
  await typeAtEndOf(page, 'Text of p1', ' only here')
  await toPages(page)
  const offer = page.getByRole('button', { name: 'Restore the page' })
  await expect(offer).toBeVisible()
  // While the message holds the only copy, closing the tab asks first.
  const asks = () =>
    page.evaluate(() => {
      const e = new Event('beforeunload', { cancelable: true })
      window.dispatchEvent(e)
      return e.defaultPrevented
    })
  expect(await asks()).toBe(true)
  await other.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1')
  await offer.click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 only here')
  expect(await asks()).toBe(false)
})

test('TC-SAVE-E34: words are offered back when the page is left before the deletion is known here', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context, true)
  await deletePageIn(page)
  await expect.poll(async () => (await stored(page, 'pages')).length).toBe(1)
  await typeAtEndOf(other, 'Text of p1', ' only here')
  await toPages(other)
  await other.getByRole('button', { name: 'Restore the page' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 only here')
})

test('TC-SAVE-E35: the cursor stays in place on a page stored without block ids', async ({
  page,
  context,
}) => {
  const bare = ['Alpha', 'Beta'].map((t) => ({
    type: 'paragraph',
    content: [{ type: 'text', text: t, styles: {} }],
  }))
  await seed(page, { pages: [pageRow('p1', 0, { content: bare })] })
  const other = await context.newPage()
  await openPage(page, 'p1')
  await openPage(other, 'p1')
  await editor(other).getByText('Alpha').click()
  await other.keyboard.press('End')
  await editor(page).getByText('Beta').click()
  await page.keyboard.press('End')
  await page.keyboard.press('Enter')
  await page.keyboard.type('Gamma')
  await expect(editor(other)).toContainText('Gamma')
  await other.keyboard.type(' here')
  await expect(editor(other)).toContainText('Alpha here')
})

test('TC-SAVE-E36: many open messages never fill a small screen, and the newest is in view', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 })
  const all = ['r1', 'r2', 'r3', 'r4', 'r5']
  const [d] = DIALOGS
  await seed(page, { prompts: all.map((id) => ({ ...d.row, id, title: `Item ${id}` })) })
  await page.goto('/dashboard/prompts')
  for (const id of all) {
    await page.getByRole('button', { name: `Edit prompt: Item ${id}`, exact: true }).press('Enter')
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Title').first().fill(`Mine ${id}`)
    // Another tab changes the same title while the form is open.
    await page.evaluate(
      ([k, rowId]) => {
        const rows = JSON.parse(localStorage.getItem(k) ?? '[]') as { id: string; title: string }[]
        localStorage.setItem(
          k,
          JSON.stringify(rows.map((r) => (r.id === rowId ? { ...r, title: `Theirs ${rowId}` } : r)))
        )
      },
      [key('prompts'), id]
    )
    await dialog.getByRole('button', { name: /^Save/ }).press('Enter')
    await expect(dialog).toHaveCount(0)
  }
  const offers = page.getByRole('button', { name: 'Use the other version' })
  await expect(offers).toHaveCount(5)
  const area = page.getByRole('status').filter({ has: offers.first() })
  expect((await area.boundingBox())?.height).toBeLessThanOrEqual(320)
  await expect(offers.last()).toBeInViewport()
  // The newest comes last, and the older ones can be reached by scrolling.
  await offers.first().scrollIntoViewIfNeeded()
  await expect(offers.first()).toBeInViewport()
  await offers.last().press('Enter')
  await expect.poll(async () => (await row(page, 'prompts', 'r5'))?.title).toBe('Theirs r5')
})

// ---- Found by the fourth separate review ----

test('TC-SAVE-E37: words from a deleted page are still offered back outside the dashboard', async ({
  page,
  context,
}) => {
  await page.goto('/')
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  await openPage(page, 'p1')
  const other = await context.newPage()
  await openPage(other, 'p1')
  await expect(editor(page)).toContainText('Text of p1')
  await deletePageIn(other)
  await expect(page.getByRole('alert')).toContainText('was deleted')
  await typeAtEndOf(page, 'Text of p1', ' only here')
  // Goes to the front page inside the app, as the Back button can.
  await page.evaluate(() => {
    history.pushState({}, '', '/')
    window.dispatchEvent(new PopStateEvent('popstate'))
  })
  await expect(editor(page)).toHaveCount(0)
  await page.getByRole('button', { name: 'Restore the page' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 only here')
})

test('TC-SAVE-E38: taking the other version of a page deleted since can be undone', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context, true)
  await typeAtEndOf(page, 'Text of p1', ' HERE')
  await expect.poll(() => contentOf(page)).toContain(' HERE')
  await typeAtEndOf(other, 'Text of p1', ' THERE')
  await expect(other.getByRole('button', { name: 'Use the other version' })).toBeVisible()
  await deletePageIn(page)
  await expect.poll(async () => (await stored(page, 'pages')).length).toBe(1)
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 HERE')
  await other.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 THERE')
})

test('TC-SAVE-E39: a half-refused change of weekly answers never loses your own', async ({
  page,
  context,
}) => {
  await page.goto('/dashboard/review')
  const other = await context.newPage()
  await holdMessages(other)
  await other.goto('/dashboard/review')
  await expect(other.locator('#next-focus')).toBeVisible()
  const close = (p: Page) => p.getByRole('button', { name: 'Save weekly review' }).click()
  for (const [p, name] of [
    [page, 'theirs'],
    [other, 'mine'],
  ] as const) {
    await p.locator('#what-worked').fill(`Worked ${name}`)
    await p.locator('#next-focus').fill(`Focus ${name}`)
  }
  await close(page)
  await close(other)
  const both = () =>
    page.evaluate(() => [
      localStorage.getItem('lifeos:weekly-worked'),
      localStorage.getItem('lifeos:next-week-focus'),
    ])
  await expect.poll(both).toEqual(['Worked mine', 'Focus mine'])
  // The browser stores one more answer, then refuses the other tab's second one once.
  await other.evaluate(() => {
    const setItem = Storage.prototype.setItem
    let theirs = 0
    Storage.prototype.setItem = function (k: string, v: string) {
      if (v.endsWith('theirs') && ++theirs === 2)
        throw new DOMException('full', 'QuotaExceededError')
      setItem.call(this, k, v)
    }
  })
  const take = other.getByRole('button', { name: 'Use the other version' })
  await take.press('Enter')
  await expect(other.getByText('Not stored: this browser refused to save')).toBeVisible()
  expect(await both()).toEqual(['Worked mine', 'Focus mine'])
  await take.press('Enter')
  await expect.poll(both).toEqual(['Worked theirs', 'Focus theirs'])
  await other
    .getByText('Showing the other version')
    .locator('..')
    .getByRole('button', { name: 'Undo' })
    .press('Enter')
  await expect.poll(both).toEqual(['Worked mine', 'Focus mine'])
})

test('TC-SAVE-E40: words saved while leaving a page come back with Undo, even if it was deleted since', async ({
  page,
  context,
}) => {
  await seed(page, { pages: [pageRow('p1', 0), pageRow('p2', 1)] })
  const other = await openTwice(page, context, true)
  await typeAtEndOf(page, 'Text of p1', ' HERE')
  await expect.poll(() => contentOf(page)).toContain(' HERE')
  await typeAtEndOf(other, 'Text of p1', ' THERE')
  // At once, so the words are saved by leaving and not by the half-second timer.
  await toPages(other)
  await expect.poll(() => contentOf(page)).toContain('Text of p1 THERE')
  await expect(editor(page)).toContainText('THERE')
  await deletePageIn(page)
  await expect.poll(async () => (await stored(page, 'pages')).length).toBe(1)
  await other.getByRole('button', { name: 'Use the other version' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 HERE')
  await other.getByRole('button', { name: 'Undo' }).click()
  await expect.poll(() => contentOf(page)).toContain('Text of p1 THERE')
})

// Phones, above all iPhones, often close a tab without the event that asks "leave this page?".
test.describe('Closing without a warning (BUG-SAVE-14)', () => {
  const words = 'Typed a moment ago'

  async function typeInPage(page: Page) {
    // The ordinary delayed saves come much later here, so they cannot be what stored the words.
    await page.addInitScript(() => {
      const real = window.setTimeout
      window.setTimeout = ((f: TimerHandler, ms?: number, ...rest: unknown[]) =>
        real(f, ms === 400 || ms === 500 ? 60_000 : ms, ...rest)) as typeof window.setTimeout
    })
    await seed(page, { pages: [pageRow('one', 0)] })
    await page.goto('/dashboard/pages/one')
    const editor = page.locator('.bn-editor[contenteditable="true"]')
    await expect(editor).toContainText('Text of one')
    await editor.click()
    await page.getByLabel('Page title').fill('New title')
    await editor.click()
    await page.keyboard.type(words)
  }
  const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k) ?? '', key('pages'))

  test('TC-SAVE-E41: a browser that never sends "beforeunload" still keeps the last words', async ({
    page,
  }) => {
    await page.addInitScript(() =>
      window.addEventListener('beforeunload', (e) => e.stopImmediatePropagation())
    )
    await typeInPage(page)
    await page.goto('/favicon.svg')
    expect(await stored(page)).toContain(words)
    expect(await stored(page)).toContain('New title')
  })

  test('TC-SAVE-E42: switching to another app saves the last words at once', async ({ page }) => {
    await typeInPage(page)
    const at = await page.evaluate((k) => {
      Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true })
      document.dispatchEvent(new Event('visibilitychange'))
      return localStorage.getItem(k) ?? ''
    }, key('pages'))
    expect(at).toContain(words)
    expect(at).toContain('New title')
  })
})
