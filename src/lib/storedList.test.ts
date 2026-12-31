import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  createStoredList,
  forgetUnsaved,
  hasUnsaved,
  mergeRows,
  onSaveConflict,
  retryUnsaved,
  SAVE_FAILED,
  unsavedRows,
} from './storedList'
import { conflictingFields, rebaseDraft } from './editUndo'

// LIFE-SAVE-001: two lists on one key stand for the same list open in two tabs.
const store = new Map<string, string>()
let full = false
beforeEach(() => {
  store.clear()
  full = false
  forgetUnsaved()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      if (full) throw new DOMException('full', 'QuotaExceededError')
      store.set(k, v)
    },
  })
})
afterEach(() => vi.unstubAllGlobals())

type Row = { id: string; text?: string }
const parse = (raw: string): Row[] | null => {
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? (v as Row[]) : null
  } catch {
    return null
  }
}
const open = (seed: Row[] = []) => createStoredList<Row>('list', parse, seed)
const add = (id: string) => (rows: Row[]) => [...rows, { id }]
const ids = (rows: Row[]) => rows.map((r) => r.id)
const saved = () => ids(JSON.parse(store.get('list') ?? '[]') as Row[])

describe('a list open in two tabs', () => {
  it('TC-SAVE-U01: a save keeps what the other tab saved, even before any message arrives', () => {
    const a = open()
    const b = open()
    a.change(add('from-a'))
    b.change(add('from-b'))
    expect(saved()).toEqual(['from-a', 'from-b'])
  })

  it('TC-SAVE-U02: a change the browser refused stays visible and is saved on top of later saves', () => {
    const a = open()
    const b = open()
    full = true
    expect(a.change(add('refused'))).toBe(false)
    expect(ids(a.rows)).toEqual(['refused'])
    expect(a.error).toBe(SAVE_FAILED)
    full = false
    b.change(add('from-b'))
    a.refresh()
    expect(ids(a.rows)).toEqual(['from-b', 'refused'])
    a.change(add('later'))
    expect(saved()).toEqual(['from-b', 'refused', 'later'])
    expect(a.error).toBeNull()
  })

  it('TC-SAVE-U03: an all-or-nothing change that is refused leaves the list as it was', () => {
    const a = open([{ id: 'first' }])
    full = true
    expect(a.change(add('import'), { atomic: true })).toBe(false)
    expect(ids(a.rows)).toEqual(['first'])
    expect(a.error).toBeNull()
  })

  it('TC-SAVE-U04: a list cleared in the other tab is not written back', () => {
    const a = open([{ id: 'example' }])
    a.change(add('old'))
    store.delete('list')
    a.change(add('new'))
    expect(saved()).toEqual(['example', 'new'])
  })

  it('TC-SAVE-U05: a change that changes nothing writes nothing', () => {
    const a = open([{ id: 'example' }])
    expect(a.change((rows) => rows)).toBe(true)
    expect(store.has('list')).toBe(false)
  })
})

describe('forms open while their record changes', () => {
  const base = { title: 'A', notes: '', tags: ['1'] }

  it('TC-SAVE-U06: untouched fields follow the record, typed ones keep their text', () => {
    expect(rebaseDraft(base, { ...base, notes: 'typed' }, { ...base, title: 'B' })).toEqual({
      title: 'B',
      notes: 'typed',
      tags: ['1'],
    })
  })

  it('TC-SAVE-U07: only a field changed to different values in both places is a conflict', () => {
    const stored = { ...base, title: 'Theirs', notes: 'Theirs' }
    expect(conflictingFields(base, { title: 'Mine' }, stored)).toEqual(['title'])
    expect(conflictingFields(base, { title: 'Theirs' }, stored)).toEqual([])
    expect(conflictingFields(base, { tags: ['2'] }, stored)).toEqual([])
    expect(conflictingFields(base, { tags: ['2'] }, { ...base, tags: ['3'] }, ['tags'])).toEqual([])
  })
})

describe('changes refused earlier meet newer saves', () => {
  const base = [
    { id: 'a', title: 'A', notes: '' },
    { id: 'b', title: 'B', notes: '' },
  ]

  it('TC-SAVE-U08: different fields are both kept', () => {
    const mine = [{ ...base[0], title: 'Mine' }, base[1]]
    const stored = [{ ...base[0], notes: 'Theirs' }, base[1]]
    expect(mergeRows(base, mine, stored)).toEqual({
      rows: [{ id: 'a', title: 'Mine', notes: 'Theirs' }, base[1]],
      conflicts: [],
    })
  })

  it('TC-SAVE-U09: the same field keeps the newer save and reports this one', () => {
    const mine = [{ ...base[0], title: 'Mine' }, base[1]]
    const stored = [{ ...base[0], title: 'Newer' }, base[1]]
    expect(mergeRows(base, mine, stored)).toEqual({
      rows: stored,
      conflicts: [{ id: 'a', mine: { title: 'Mine' } }],
    })
  })

  it('TC-SAVE-U10: a deletion never removes work done in the other place', () => {
    const edited = { ...base[0], title: 'Edited' }
    // Deleted here, edited there; then deleted there, edited here.
    expect(mergeRows(base, [base[1]], [edited, base[1]]).rows).toEqual([edited, base[1]])
    expect(mergeRows(base, [edited, base[1]], [base[1]]).rows).toEqual([base[1], edited])
    // Untouched in the other place: it stays deleted.
    expect(mergeRows(base, [base[1]], base).rows).toEqual([base[1]])
    expect(mergeRows(base, base, [base[1]]).rows).toEqual([base[1]])
  })

  it('TC-SAVE-U11: unsaved rows are listed for a backup until they are stored or given up', () => {
    const a = open()
    full = true
    a.change(add('refused'))
    expect(unsavedRows('list')).toEqual([{ id: 'refused' }])
    full = false
    retryUnsaved()
    expect(hasUnsaved()).toBe(false)
    expect(saved()).toEqual(['refused'])
    full = true
    a.change(add('given-up'))
    forgetUnsaved()
    expect(ids(a.rows)).toEqual(['refused'])
    expect(hasUnsaved()).toBe(false)
  })

  it('TC-SAVE-U12: taking your version brings back a record deleted since, and can be undone', async () => {
    store.set('list', JSON.stringify([{ id: 'a', text: 'Old' }]))
    const a = open()
    const b = open()
    const useMine: (() => () => boolean)[] = []
    const stop = onSaveConflict((c) => useMine.push(c.useMine))
    full = true
    a.change((rows) => rows.map((r) => ({ ...r, text: 'Mine' })))
    full = false
    b.change((rows) => rows.map((r) => ({ ...r, text: 'Theirs' })))
    a.refresh()
    await Promise.resolve()
    b.change(() => [])
    const undo = useMine[0]()
    expect(JSON.parse(store.get('list') ?? '[]')).toMatchObject([{ id: 'a', text: 'Mine' }])
    expect(undo()).toBe(true)
    expect(saved()).toEqual([])

    // Brought back again, then changed elsewhere: Undo leaves that work alone and says so.
    const again = useMine[0]()
    b.change((rows) => rows.map((r) => ({ ...r, notes: 'Written later' })))
    expect(again()).toBe(false)
    expect(JSON.parse(store.get('list') ?? '[]')).toMatchObject([{ notes: 'Written later' }])
    stop()
  })
})
