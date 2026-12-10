import { describe, it, expect, beforeEach, vi } from 'vitest'
import { clearDemoData, demoKey, readDemoList, writeDemoList } from './demoStore'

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
    writeDemoList('tasks', [{ id: 'x', title: 'Saved' }])
    expect(readDemoList('tasks', [])).toEqual([{ id: 'x', title: 'Saved' }])
  })

  it('TC-DP-U03: ignores bad JSON and drops rows without an id', () => {
    localStorage.setItem(demoKey('jobs'), '{not json')
    expect(readDemoList('jobs', [{ id: 'f' }])).toEqual([{ id: 'f' }])
    localStorage.setItem(demoKey('jobs'), JSON.stringify([{ id: 'ok' }, { title: 'no id' }, null, 3]))
    expect(readDemoList('jobs', [])).toEqual([{ id: 'ok' }])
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
