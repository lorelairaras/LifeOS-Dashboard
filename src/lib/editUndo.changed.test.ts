import { describe, expect, it } from 'vitest'
import { changedFields, mergeList, planSave, revertIfUnchanged } from './editUndo'

interface Fields {
  title: string
  why: string
  taskIds: string[]
}

describe('changedFields', () => {
  it('TC-GOAL-010: keeps only edited fields, comparing lists by value', () => {
    const base = { title: 'A', why: '', taskIds: ['1'] }
    expect(changedFields<Fields>(base, { title: 'B', why: '', taskIds: ['1'] })).toEqual({
      title: 'B',
    })
    expect(changedFields<Fields>(base, { ...base })).toEqual({})
    expect(changedFields<Fields>(base, { ...base, taskIds: [] })).toEqual({ taskIds: [] })
  })

  it('TC-GOAL-012: list edits are merged with changes made elsewhere', () => {
    // Added 3 here while 2 was added elsewhere.
    expect(mergeList(['1'], ['1', '3'], ['1', '2'])).toEqual(['1', '2', '3'])
    // Removed 1 here while 2 was added elsewhere.
    expect(mergeList(['1'], [], ['1', '2'])).toEqual(['2'])
    // Removed elsewhere stays removed; the same addition on both sides appears once.
    expect(mergeList(['1', '2'], ['1', '2', '3'], ['1', '3'])).toEqual(['1', '3'])
  })

  it('TC-GOAL-011: undo of a partial save leaves later edits to other fields alone', () => {
    const before = { title: 'A', taskIds: ['1'] }
    const undo = revertIfUnchanged(before, { title: 'B' })
    expect(undo({ title: 'B', taskIds: ['1', '2'] })).toEqual({ title: 'A' })
    expect(undo({ title: 'C', taskIds: ['1'] })).toBeNull()
  })

  it('TC-EDIT-001: an unfilled field and an empty one count as the same', () => {
    expect(changedFields<{ notes?: string }>({ notes: '' }, { notes: undefined })).toEqual({})
    expect(changedFields<{ notes?: string }>({ notes: 'x' }, { notes: undefined })).toEqual({
      notes: undefined,
    })
  })

  it('TC-EDIT-002: a save keeps a field changed elsewhere and asks for a fresh form', () => {
    interface T {
      title: string
      status: string
      notes?: string
    }
    const base: T = { title: 'A', status: 'todo' }
    // Ticked done elsewhere; only the title was edited here.
    const plan = planSave<T>(
      base,
      { ...base, title: 'B', notes: undefined },
      { ...base, status: 'done' }
    )
    expect(plan).toEqual({ changed: { title: 'B' }, stale: true })
    // Nothing changed elsewhere: the form already shows the result.
    expect(planSave<T>(base, { ...base, title: 'B' }, base)).toEqual({
      changed: { title: 'B' },
      stale: false,
    })
    // Changed in both places: this save wins.
    expect(planSave<T>(base, { ...base, title: 'B' }, { ...base, title: 'C' })).toEqual({
      changed: { title: 'B' },
      stale: false,
    })
    // Not edited here, changed elsewhere: nothing to write, but the form is out of date.
    expect(planSave<T>(base, base, { ...base, title: 'C' })).toEqual({ changed: {}, stale: true })
  })

  it('TC-EDIT-003: id lists ignore order, other lists do not', () => {
    interface T {
      ids: string[]
      stack: string[]
    }
    const base: T = { ids: ['1', '2'], stack: ['a', 'b'] }
    const data: T = { ids: ['2', '1'], stack: ['b', 'a'] }
    expect(planSave<T>(base, data, base, ['ids'])).toEqual({
      changed: { stack: ['b', 'a'] },
      stale: false,
    })
  })
})
