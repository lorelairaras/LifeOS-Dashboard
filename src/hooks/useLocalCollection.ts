import { useCallback, useSyncExternalStore } from 'react'
import { readDemoList, writeDemoList } from '@/lib/demoStore'
import { newId } from '@/lib/storageCheck'

/** Fields every saved row has; the collection sets them, callers never do. */
export interface StoredRow {
  id: string
  createdAt: string
  updatedAt: string
}

export const SAVE_FAILED =
  'Could not save in this browser. Storage may be full or blocked; download a backup from Settings.'

type Row = { id: string }
/** Field changes for one row (stored fields such as id and dates are managed here). */
export type Changes<T> = Partial<Omit<T, keyof StoredRow>>

interface Store {
  rows: Row[]
  error: string | null
  listeners: Set<() => void>
}

/*
 * One store per list, shared by every component that uses it. Undo closures write to the
 * store, not to a component's state, so Undo still works after the page that showed the
 * toast has closed (the toast lives in the dashboard layout).
 */
const stores = new Map<string, Store>()

function storeFor(name: string, seed: Row[]): Store {
  let s = stores.get(name)
  if (!s) {
    s = { rows: readDemoList(name, seed), error: null, listeners: new Set() }
    stores.set(name, s)
  }
  return s
}

function commit(name: string, s: Store, next: Row[]) {
  if (next === s.rows) return
  s.rows = next
  s.error = writeDemoList(name, next) ? null : SAVE_FAILED
  s.listeners.forEach((l) => l())
}

// Another tab changed a list: re-read it so this tab shows the change.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    for (const [name, s] of stores) {
      if (e.key === null || e.key === `lifeos-demo-${name}-v1`) {
        s.rows = readDemoList(name, s.rows)
        s.listeners.forEach((l) => l())
      }
    }
  })
}

/** Test helper: forget cached lists so each test reads storage afresh. */
export function resetLocalCollections() {
  stores.clear()
}

/**
 * One list of rows saved in this browser (localStorage), starting from `seed` the first time.
 * LifeOS is frontend-only, so this is the whole data layer for each module.
 */
export function useLocalCollection<T extends { id: string }>(name: string, seed: T[]) {
  const s = storeFor(name, seed)
  const subscribe = useCallback(
    (listener: () => void) => {
      s.listeners.add(listener)
      return () => {
        s.listeners.delete(listener)
      }
    },
    [s]
  )
  // The store only holds rows of this list, written by this hook, so they are T.
  const rows = useSyncExternalStore(subscribe, () => s.rows) as T[]
  const error = useSyncExternalStore(subscribe, () => s.error)

  const setRows = useCallback(
    (next: T[] | ((prev: T[]) => T[])) => {
      commit(name, s, typeof next === 'function' ? next(s.rows as T[]) : next)
    },
    [name, s]
  )

  const add = useCallback(
    (input: Omit<T, keyof StoredRow>): T => {
      const now = new Date().toISOString()
      // The spread adds exactly the StoredRow fields that Omit removed, so this is a T.
      const row = {
        ...input,
        id: newId(),
        createdAt: now,
        updatedAt: now,
      } as unknown as T
      setRows((prev) => [...prev, row])
      return row
    },
    [setRows]
  )

  const update = useCallback(
    /**
     * `changes` may be a function of the latest stored row (so Undo never works from a stale
     * copy); returning null leaves the row untouched. Returns whether the row was changed.
     */
    (id: string, changes: Changes<T> | ((row: T) => Changes<T> | null)): boolean => {
      const now = new Date().toISOString()
      const row = (s.rows as T[]).find((r) => r.id === id)
      const c = row && typeof changes === 'function' ? changes(row) : changes
      if (!row || !c) return false
      setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...c, updatedAt: now } : r)))
      return true
    },
    [s, setRows]
  )

  /** Removes a row and returns a function that puts it back where it was (for Undo). */
  const remove = useCallback(
    (id: string): (() => void) => {
      const current = s.rows as T[]
      const index = current.findIndex((r) => r.id === id)
      const row = current[index]
      setRows((prev) => prev.filter((r) => r.id !== id))
      return () => {
        if (!row) return
        setRows((prev) => {
          if (prev.some((r) => r.id === row.id)) return prev
          const next = [...prev]
          next.splice(Math.min(index, next.length), 0, row)
          return next
        })
      }
    },
    [s, setRows]
  )

  /**
   * Undo for "added": removes a new row only if it is unchanged since it was added, so Undo never
   * throws away later edits (LIFE-STATES-001). Returns false when the row was kept.
   */
  const undoAdd = useCallback(
    (added: T): boolean => {
      // Every stored row has updatedAt (set here), even when its type does not list it.
      const stored = s.rows.find((r) => r.id === added.id) as Partial<StoredRow> | undefined
      if (!stored) return true // already gone
      if (stored.updatedAt !== (added as Partial<StoredRow>).updatedAt) return false
      setRows((prev) => prev.filter((r) => r.id !== added.id))
      return true
    },
    [s, setRows]
  )

  return { rows, setRows, error, add, update, remove, undoAdd }
}
