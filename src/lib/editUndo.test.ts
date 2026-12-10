import { describe, expect, it } from 'vitest'
import { revertIfUnchanged } from './editUndo'

interface Row {
  title: string
  notes?: string
  tags: string[]
}

describe('revertIfUnchanged (LIFE-PANEL-001)', () => {
  it('TC-PANEL-001: restores the earlier values while the saved ones are in place', () => {
    const before: Row = { title: 'A', notes: 'old', tags: ['x'] }
    const undo = revertIfUnchanged(before, { title: 'B', notes: undefined, tags: ['x', 'y'] })
    expect(undo({ title: 'B', tags: ['x', 'y'] })).toEqual({
      title: 'A',
      notes: 'old',
      tags: ['x'],
    })
  })

  it('TC-PANEL-002: leaves the row alone after a later edit', () => {
    const undo = revertIfUnchanged<Row, Partial<Row>>({ title: 'A', tags: [] }, { title: 'B' })
    expect(undo({ title: 'C', tags: [] })).toBeNull()
  })

  it('TC-PANEL-003: compares lists by content, and fields not saved do not matter', () => {
    const undo = revertIfUnchanged<Row, Partial<Row>>({ title: 'A', tags: ['x'] }, { tags: ['y'] })
    expect(undo({ title: 'changed elsewhere', tags: ['y'] })).toEqual({ tags: ['x'] })
    expect(undo({ title: 'A', tags: ['z'] })).toBeNull()
  })
})
