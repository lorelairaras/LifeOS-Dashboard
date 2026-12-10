import { describe, expect, it, vi } from 'vitest'
import {
  appliedFilters,
  cleanFilters,
  MAX_VIEWS,
  newViewId,
  restoreView,
  dueGroup,
  isFiltered,
  matchesSearch,
  matchingView,
  nameProblem,
  parseSavedViews,
  type FilterSpec,
  type SavedView,
} from './savedViews'

// Synthetic fixtures (LIFE-VIEWS-001). 2026-12-10 is "today".
const TODAY = '2026-12-10'
const spec: FilterSpec = {
  q: { initial: '', allowed: null },
  status: { initial: 'all', allowed: ['all', 'todo', 'done'] },
}
const view = (p: Partial<SavedView>): SavedView => ({
  id: 'v1',
  name: 'Mine',
  view: 'list',
  filters: { q: '', status: 'all' },
  ...p,
})

describe('task due groups', () => {
  it('TC-VIEWS-001: overdue, today, next 7 days, later, no date', () => {
    expect(dueGroup('2026-12-09', false, TODAY)).toBe('overdue')
    expect(dueGroup('2026-12-10', false, TODAY)).toBe('today')
    expect(dueGroup('2026-12-11', false, TODAY)).toBe('week')
    expect(dueGroup('2026-12-17', false, TODAY)).toBe('week') // 7 days out
    expect(dueGroup('2026-12-18', false, TODAY)).toBe('later')
    expect(dueGroup('2027-01-02', false, '2026-12-28')).toBe('week') // across a year end
    expect(dueGroup(undefined, false, TODAY)).toBe('none')
    expect(dueGroup('not a date', false, TODAY)).toBe('none')
    // Stored due dates are date-only; a longer value is read by its date part only.
    expect(dueGroup('2026-12-10T09:00:00Z', false, TODAY)).toBe('today')
  })

  it('TC-VIEWS-002: a finished task whose date has passed is never overdue', () => {
    expect(dueGroup('2026-12-01', true, TODAY)).toBe('past')
    expect(dueGroup('2026-12-10', true, TODAY)).toBe('today')
  })
})

describe('stored filters and views', () => {
  it('TC-VIEWS-003: unknown keys, wrong types and stale values fall back to defaults', () => {
    expect(cleanFilters(spec, { q: 'cv', status: 'archived', extra: 'x' })).toEqual({
      q: 'cv',
      status: 'all',
    })
    expect(cleanFilters(spec, { q: 42, status: 'done' })).toEqual({ q: '', status: 'done' })
    expect(cleanFilters(spec, null)).toEqual({ q: '', status: 'all' })
    expect(cleanFilters(spec, { q: 'x'.repeat(500) }).q).toHaveLength(200)
  })

  it('TC-VIEWS-004: damaged storage gives an empty list; broken and duplicate entries are dropped', () => {
    expect(parseSavedViews(spec, '{not json')).toEqual([])
    expect(parseSavedViews(spec, '{"a":1}')).toEqual([])
    expect(parseSavedViews(spec, null)).toEqual([])
    const raw = JSON.stringify([
      { id: 'a', name: ' Urgent ', view: 'board', filters: { status: 'todo' } },
      { id: 'b', name: 'urgent', view: 'list', filters: {} }, // same name, different case
      { id: 'c', name: '', view: 'list', filters: {} },
      { id: 'd', name: 'Old mode', view: 'calendar', filters: {} },
      { name: 'No id', view: 'list', filters: {} },
      'junk',
    ])
    expect(parseSavedViews(spec, raw)).toEqual([
      { id: 'a', name: 'Urgent', view: 'board', filters: { q: '', status: 'todo' } },
    ])
  })

  it('TC-VIEWS-005: at most 12 views are kept', () => {
    const many = Array.from({ length: 15 }, (_, i) => ({
      id: `v${i}`,
      name: `View ${i}`,
      view: 'list',
      filters: {},
    }))
    expect(parseSavedViews(spec, JSON.stringify(many))).toHaveLength(12)
  })

  it('TC-VIEWS-006: name rules', () => {
    const existing = [view({ name: 'Urgent' })]
    expect(nameProblem('   ', existing)).toMatch(/name/)
    expect(nameProblem('x'.repeat(41), existing)).toMatch(/40/)
    expect(nameProblem(' urgent ', existing)).toMatch(/already exists/)
    expect(nameProblem('Career', existing)).toBeNull()
    const full = Array.from({ length: 12 }, (_, i) => view({ id: `v${i}`, name: `V${i}` }))
    expect(nameProblem('One more', full)).toMatch(/12/)
  })

  it('TC-VIEWS-007: a saved view matches only when view and every filter are equal', () => {
    const views = [view({ filters: { q: '', status: 'todo' } })]
    expect(matchingView(views, 'list', { q: '', status: 'todo' })?.id).toBe('v1')
    expect(matchingView(views, 'table', { q: '', status: 'todo' })).toBeUndefined()
    expect(matchingView(views, 'list', { q: 'cv', status: 'todo' })).toBeUndefined()
    expect(isFiltered(spec, { q: '', status: 'all' })).toBe(false)
    expect(isFiltered(spec, { q: ' ', status: 'all' })).toBe(true)
    expect(matchesSearch(' CV ', 'Update cv for roles')).toBe(true)
    expect(matchesSearch('cv', undefined, 'Acme')).toBe(false)
    expect(matchesSearch('', 'anything')).toBe(true)
  })
})

describe('review fixes', () => {
  const A = view({ id: 'a', name: 'A' })
  const B = view({ id: 'b', name: 'B' })
  const C = view({ id: 'c', name: 'C' })

  it('TC-VIEWS-008: Board ignores the status filter it hides, for saving and matching', () => {
    const f = { q: 'cv', status: 'done' }
    expect(appliedFilters(spec, 'board', f)).toEqual({ q: 'cv', status: 'all' })
    expect(appliedFilters(spec, 'list', f)).toBe(f)
    const boardView = view({ view: 'board', filters: { q: '', status: 'all' } })
    expect(
      matchingView([boardView], 'board', appliedFilters(spec, 'board', { q: '', status: 'done' }))
    ).toBe(boardView)
  })

  it('TC-VIEWS-009: Undo puts views back in place, even when undone out of order', () => {
    // From [A,B,C]: delete A (no prev, next B), then B (no prev, next C).
    const afterA = restoreView([C], A, null, 'b') // B is gone: goes first
    expect(afterA?.map((v) => v.id)).toEqual(['a', 'c'])
    const afterB = restoreView(afterA ?? [], B, null, 'c')
    expect(afterB?.map((v) => v.id)).toEqual(['a', 'b', 'c'])
    // Last item: after its previous neighbour.
    expect(restoreView([A, B], C, 'b', null)?.map((v) => v.id)).toEqual(['a', 'b', 'c'])
    // Already back: unchanged.
    expect(restoreView([A, B], A, null, 'b')?.map((v) => v.id)).toEqual(['a', 'b'])
  })

  it('TC-VIEWS-010: Undo refuses a name now in use or a full list', () => {
    expect(restoreView([view({ id: 'x', name: 'a' })], A, null, null)).toBeNull()
    const full = Array.from({ length: MAX_VIEWS }, (_, i) => view({ id: `v${i}`, name: `V${i}` }))
    expect(restoreView(full, A, null, null)).toBeNull()
  })

  it('TC-VIEWS-011: duplicate stored ids are dropped; ids are made without crypto.randomUUID', () => {
    const raw = JSON.stringify([
      { id: 'a', name: 'One', view: 'list', filters: {} },
      { id: 'a', name: 'Two', view: 'list', filters: {} },
    ])
    expect(parseSavedViews(spec, raw).map((v) => v.name)).toEqual(['One'])
    vi.stubGlobal('crypto', {})
    const id = newViewId()
    vi.unstubAllGlobals()
    expect(id).toMatch(/^v-/)
    expect(newViewId()).not.toBe(newViewId())
  })
})
