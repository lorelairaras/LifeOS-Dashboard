import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  clearDemoData,
  cleanRow,
  demoKey,
  exportDemoData,
  importDemoData,
  listsLostByRestore,
  readDemoList,
  startBlankWorkspace,
  writeDemoList,
} from './demoStore'

// TC-DP-U01..U04 — demo-mode storage helpers

// Unit tests run in Node, which has no localStorage: give the module a small in-memory one.
const store = new Map<string, string>()
vi.stubGlobal('localStorage', {
  getItem: (k: string) => store.get(k) ?? null,
  setItem: (k: string, v: string) => void store.set(k, String(v)),
  removeItem: (k: string) => void store.delete(k),
  clear: () => store.clear(),
  key: (i: number) => [...store.keys()][i] ?? null,
  get length() {
    return store.size
  },
})

describe('demoStore', () => {
  beforeEach(() => localStorage.clear())

  it('TC-DP-U01: returns the fallback when nothing is stored', () => {
    expect(readDemoList('tasks', [{ id: 'a' }])).toEqual([{ id: 'a' }])
  })

  it('TC-DP-U02: round-trips saved rows', () => {
    writeDemoList('tasks', [{ id: 'x', title: 'Saved', status: 'done' }])
    expect(readDemoList('tasks', [])).toMatchObject([{ id: 'x', title: 'Saved', status: 'done' }])
  })

  it('TC-DP-U03: ignores bad JSON and drops rows without an id', () => {
    localStorage.setItem(demoKey('jobs'), '{not json')
    expect(readDemoList('jobs', [{ id: 'f' }])).toEqual([{ id: 'f' }])
    localStorage.setItem(
      demoKey('misc'),
      JSON.stringify([{ id: 'ok' }, { title: 'no id' }, null, 3])
    )
    expect(readDemoList('misc', [])).toMatchObject([{ id: 'ok' }])
  })

  it('TC-DP-U04: an empty saved list stays empty (user deleted everything)', () => {
    writeDemoList('habits', [])
    expect(readDemoList('habits', [{ id: 'seed' }])).toEqual([])
  })

  it('TC-DP-U05: clearDemoData removes only demo keys', () => {
    writeDemoList('tasks', [{ id: 'x' }])
    localStorage.setItem('lifeos-demo-pages-v1', '[]')
    localStorage.setItem('lifeos-theme', 'dark')
    clearDemoData()
    expect(localStorage.getItem(demoKey('tasks'))).toBeNull()
    expect(localStorage.getItem('lifeos-demo-pages-v1')).toBeNull()
    expect(localStorage.getItem('lifeos-theme')).toBe('dark')
  })
})

describe('cleanRow and restore', () => {
  beforeEach(() => localStorage.clear())

  it('TC-DP-U06: fills safe defaults the UI relies on', () => {
    expect(cleanRow('prompts', { id: 'p', title: 'T', body: 'B' })).toMatchObject({
      tags: [],
      category: 'other',
    })
    expect(cleanRow('tasks', { id: 't', title: 'T', status: 'weird' })).toMatchObject({
      status: 'todo',
      priority: 'medium',
    })
  })

  it('TC-DP-U07: drops rows the UI cannot show', () => {
    expect(cleanRow('tasks', { id: 't' })).toBeNull()
    expect(cleanRow('habit-checks', { id: 'c', habitId: 'h', date: 'yesterday' })).toBeNull()
    expect(
      cleanRow('budget', { id: 'b', title: 'x', category: 'c', amount: 'ten', date: '2026-01-01' })
    ).toBeNull()
  })

  it('TC-FD-009: food and meal rows from a backup get safe defaults', () => {
    expect(
      cleanRow('food', {
        id: 'f',
        name: 'Larb',
        timesHad: 2,
        rating: 9,
        lastHad: 'soon',
        kind: 'snack',
      })
    ).toMatchObject({
      cuisine: '',
      where: '',
      notes: '',
      tags: [],
      rating: null,
      lastHad: null,
      kind: 'dish',
      status: 'tried',
    })
    expect(cleanRow('food', { id: 'f', name: 'Larb' })).toBeNull() // timesHad missing
    expect(
      cleanRow('meals', { id: 'm', date: '2026-12-01', what: 'Soup', foodId: 5 })
    ).toMatchObject({ foodId: null, groups: [], meal: 'lunch' })
    expect(cleanRow('meals', { id: 'm', date: 'today', what: 'Soup' })).toBeNull()
  })

  it('TC-LIB-009: library rows keep only web addresses and get safe defaults', () => {
    expect(
      cleanRow('links', {
        id: 'l',
        title: 'Docs',
        url: 'https://docs.example.org',
        favourite: 'yes',
      })
    ).toMatchObject({
      description: '',
      collection: '',
      notes: '',
      tags: [],
      favourite: false,
      visited: false,
    })
    expect(cleanRow('links', { id: 'l', title: 'Bad', url: 'javascript:alert(1)' })).toBeNull()
    expect(cleanRow('links', { id: 'l', title: 'No address' })).toBeNull()
  })

  it('TC-DP-U08: a damaged backup changes nothing', () => {
    writeDemoList('tasks', [{ id: 'keep', title: 'Keep me' }])
    const bad = JSON.stringify({ app: 'lifeos', version: 1, data: { pages: [], tasks: 'oops' } })
    expect(() => importDemoData(bad)).toThrow(/damaged/)
    expect(readDemoList('tasks', [])).toMatchObject([{ id: 'keep' }])
  })

  it('TC-DP-U09: restore replaces listed modules and resets the ones left out', () => {
    writeDemoList('jobs', [{ id: 'j', company: 'A', role: 'B' }])
    importDemoData(
      JSON.stringify({ app: 'lifeos', version: 1, data: { tasks: [{ id: 'n', title: 'New' }] } })
    )
    expect(readDemoList('tasks', [])).toMatchObject([{ id: 'n', title: 'New' }])
    expect(localStorage.getItem(demoKey('jobs'))).toBeNull()
  })

  it('TC-GOAL-009: goals survive backup, blank and restore; an older backup is reported', () => {
    const goal = { id: 'g', title: 'Goal', taskIds: ['t'], projectIds: [] }
    writeDemoList('goals', [goal])
    const backup = JSON.stringify(exportDemoData())
    expect(listsLostByRestore(backup)).toEqual([])
    startBlankWorkspace()
    expect(readDemoList('goals', [])).toEqual([])
    importDemoData(backup)
    expect(readDemoList('goals', [])).toMatchObject([goal])

    const older = JSON.stringify({ app: 'lifeos', version: 1, data: { tasks: [] } })
    expect(listsLostByRestore(older)).toEqual(['Goals'])
    localStorage.setItem('lifeos:weekly-worked', 'Shipped it')
    expect(listsLostByRestore(older)).toEqual(['Goals', 'Weekly Review answers'])
    expect(listsLostByRestore('not json')).toEqual([])
    expect(listsLostByRestore('null')).toEqual([])
  })

  it('TC-DP-U10: daily notes need a date id and text fields', () => {
    expect(
      cleanRow('today-notes', { id: '2026-12-10', focus: 'Ship', reflection: '' })
    ).toMatchObject({ focus: 'Ship' })
    expect(cleanRow('today-notes', { id: 'monday', focus: '', reflection: '' })).toBeNull()
    expect(cleanRow('today-notes', { id: '2026-12-10', focus: 3, reflection: '' })).toBeNull()
  })
})
