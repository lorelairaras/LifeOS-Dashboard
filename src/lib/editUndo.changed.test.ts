import { describe, expect, it } from 'vitest'
import { changedFields, mergeList, revertIfUnchanged } from './editUndo'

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
})
