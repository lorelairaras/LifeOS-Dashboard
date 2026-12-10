import { describe, expect, it } from 'vitest'
import {
  cleanFilters,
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
