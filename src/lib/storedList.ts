// ============================================================
// One list saved in this browser, safe to change from several tabs (LIFE-SAVE-001).
//
// Each tab used to write its own copy of the whole list, so the last tab to save removed what
// the others had saved. Now a change is a function: it is applied to the newest stored rows,
// never to a copy this tab read earlier. Changes the browser refuses to store stay in this tab,
// are merged with whatever other tabs save meanwhile, and are stored as soon as there is room.
// ============================================================

export const SAVE_FAILED =
  'Not stored yet: this browser refused to save. Storage may be full or blocked. Keep this tab open and download a backup from Settings; it includes these changes.'

type Row = { id: string }

export interface StoredList<T> {
  readonly rows: T[]
  readonly error: string | null
  /** Takes in what another tab saved since this tab last looked. */
  refresh: () => void
  /**
   * Applies a change to the newest rows and saves them. A change the browser refuses to store
   * stays visible here; with `atomic` it is dropped instead. Returns whether the rows are stored.
   */
  change: (change: (rows: T[]) => T[], options?: { atomic?: boolean }) => boolean
  subscribe: (listener: () => void) => () => void
}

/** A refused change met a newer save of the same fields. The newer save was kept. */
export interface SaveConflict {
  fields: string[]
  /** Puts this tab's version in place of the newer one. Returns a function that undoes that, and
   * answers false when it was changed since then and so was left alone. */
  useMine: () => () => boolean
}

interface Unsaved {
  rows: () => unknown[]
  retry: () => void
  forget: () => void
}
const unsavedLists = new Map<string, Unsaved>()
const conflictListeners = new Set<(c: SaveConflict) => void>()
const typing = new Set<() => unknown>()

const held = new Set<symbol>()

/** Whether this tab holds work the browser has not stored. */
export const hasUnsaved = () => unsavedLists.size > 0 || held.size > 0
/** Marks work kept only on screen, such as in a message. Returns a function that ends that. */
export function holdWork(): () => void {
  const mark = Symbol()
  held.add(mark)
  return () => {
    held.delete(mark)
  }
}
/** Whether this record is in a list the browser has not stored. */
export const isUnsaved = (id: string) =>
  [...unsavedLists.values()].some((l) => l.rows().some((r) => (r as Row).id === id))
/** Rows of one list including changes not stored yet; undefined when everything is stored. */
export const unsavedRows = (key: string) => unsavedLists.get(key)?.rows()
export const retryUnsaved = () => [...unsavedLists.values()].forEach((l) => l.retry())
/** Drops changes not stored yet; used when the user replaces the whole workspace. */
export const forgetUnsaved = () => [...unsavedLists.values()].forEach((l) => l.forget())
/**
 * Registers a function that saves words typed a moment ago, for use when the tab closes. The close
 * check calls these itself: the browser runs window listeners in the order they were added, so
 * separate listeners would run after the check. Returns a function that removes it.
 */
export function onClosing(save: () => unknown): () => void {
  typing.add(save)
  return () => {
    typing.delete(save)
  }
}
/** Saves everything typed a moment ago. */
export const saveTyping = () => typing.forEach((save) => save())
export function onSaveConflict(listener: (c: SaveConflict) => void): () => void {
  conflictListeners.add(listener)
  return () => {
    conflictListeners.delete(listener)
  }
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b)
const blank = (v: unknown) => v === undefined || v === null || v === '' || same(v, [])

/**
 * Combines changes made here (`base` to `mine`) with what is stored now, field by field. Where
 * both changed the same field, the stored value stays and the field is reported.
 */
export function mergeRows<T extends Row>(base: T[], mine: T[], stored: T[]) {
  type Fields = Record<string, unknown>
  const byId = (rows: T[]) => new Map(rows.map((r) => [r.id, r]))
  const [bases, mines, storeds] = [byId(base), byId(mine), byId(stored)]
  const rows: T[] = []
  const conflicts: { id: string; mine: Partial<T> }[] = []
  for (const theirs of stored) {
    const b = bases.get(theirs.id) as Fields | undefined
    const m = mines.get(theirs.id) as Fields | undefined
    if (!m) {
      // Deleted here: a row changed elsewhere since then is kept.
      if (!b || !same(b, theirs)) rows.push(theirs)
      continue
    }
    const t = theirs as Fields
    const merged: Fields = { ...t }
    const lost: Fields = {}
    for (const k of new Set([...Object.keys(m), ...Object.keys(b ?? {})])) {
      if (same(m[k], b?.[k]) || same(m[k], t[k])) continue
      if (k === 'updatedAt') merged[k] = String(m[k]) > String(t[k]) ? m[k] : t[k]
      else if (b ? same(t[k], b[k]) : blank(t[k])) merged[k] = m[k]
      else if (b || !blank(m[k])) lost[k] = m[k]
    }
    rows.push(merged as T)
    if (Object.keys(lost).length) conflicts.push({ id: theirs.id, mine: lost as Partial<T> })
  }
  for (const m of mine) {
    if (storeds.has(m.id)) continue
    // Deleted elsewhere: kept only when it was added or changed here.
    const b = bases.get(m.id)
    if (!b || !same(b, m)) rows.push(m)
  }
  return { rows, conflicts }
}

/** `parse` returns null when the stored text is not a list; `seed` is used then, or when empty. */
export function createStoredList<T extends Row>(
  key: string,
  parse: (raw: string) => T[] | null,
  seed: T[]
): StoredList<T> {
  const listeners = new Set<() => void>()
  // The stored text this tab last read or wrote. Undefined until the first read.
  let raw: string | null | undefined
  // The rows as stored, and with this tab's changes. The same array when nothing is unsaved.
  let stored = seed
  let rows = seed
  let error: string | null = null

  const emit = () => listeners.forEach((l) => l())

  const settle = (next: T[]) => {
    stored = next
    rows = next
    error = null
    unsavedLists.delete(key)
  }

  const read = (): boolean => {
    let latest: string | null
    try {
      latest = localStorage.getItem(key)
    } catch {
      return false // Storage blocked: keep what this tab holds.
    }
    if (latest === raw) return false
    raw = latest
    const newest = (latest && parse(latest)) || seed
    if (rows === stored) {
      settle(newest)
      return true
    }
    const merged = mergeRows(stored, rows, newest)
    stored = newest
    rows = merged.rows
    for (const { id, mine } of merged.conflicts) {
      const whole = { ...(rows.find((r) => r.id === id) as T), ...mine }
      const conflict: SaveConflict = {
        fields: Object.keys(mine),
        useMine: () => {
          const now = () => ({ updatedAt: new Date().toISOString() })
          list.refresh()
          const newer = rows.find((r) => r.id === id)
          // Deleted since then: the whole record comes back with this tab's version.
          const put: Record<string, unknown> = { ...whole, ...now() }
          list.change((all) =>
            newer
              ? all.map((r) => (r.id === id ? { ...r, ...mine, ...now() } : r))
              : [...all, put as unknown as T]
          )
          // Undone only while nothing changed those fields since.
          const untouched = (r: T) =>
            r.id === id &&
            (newer
              ? same({ ...r, ...mine }, r)
              : Object.entries(r).every(([k, v]) => same(v, put[k])))
          return () => {
            let undone = false
            list.change((all) => {
              undone = all.some(untouched)
              if (!undone) return all
              if (!newer) return all.filter((r) => !untouched(r))
              const back = Object.fromEntries(
                Object.keys(mine).map((k) => [k, (newer as Record<string, unknown>)[k]])
              )
              return all.map((r) => (untouched(r) ? { ...r, ...back, ...now() } : r))
            })
            return undone
          }
        },
      }
      // Later, because a read can happen while the screen is being drawn.
      queueMicrotask(() => conflictListeners.forEach((l) => l(conflict)))
    }
    return true
  }

  const store = (next: T[]): boolean => {
    const text = JSON.stringify(next)
    try {
      localStorage.setItem(key, text)
    } catch {
      return false
    }
    raw = text
    settle(next)
    return true
  }

  const hold = (next: T[]) => {
    rows = next
    error = SAVE_FAILED
    unsavedLists.set(key, {
      rows: () => rows,
      retry: () => {
        const moved = read()
        if (store(rows) || moved) emit()
      },
      forget: () => {
        settle(stored)
        emit()
      },
    })
  }

  const onStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === key) list.refresh()
  }

  const list: StoredList<T> = {
    get rows() {
      return rows
    },
    get error() {
      return error
    },
    refresh() {
      if (read()) emit()
    },
    change(change, { atomic = false } = {}) {
      const moved = read()
      const next = change(rows)
      if (next === rows) {
        if (moved) emit()
        return !unsavedLists.has(key)
      }
      const ok = store(next)
      if (!ok && !atomic) hold(next)
      emit()
      return ok
    },
    subscribe(listener) {
      if (listeners.size === 0) window.addEventListener('storage', onStorage)
      listeners.add(listener)
      // Messages from other tabs were not heard while nothing was listening.
      list.refresh()
      return () => {
        listeners.delete(listener)
        if (listeners.size === 0) window.removeEventListener('storage', onStorage)
      }
    },
  }
  read()
  return list
}
