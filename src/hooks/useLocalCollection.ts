import { useCallback, useEffect, useRef, useState } from 'react'
import { readDemoList, writeDemoList } from '@/lib/demoStore'

/** Fields every saved row has; the collection sets them, callers never do. */
export interface StoredRow {
  id: string
  createdAt: string
  updatedAt: string
}

export const SAVE_FAILED = 'Could not save in this browser. Storage may be full or blocked; download a backup from Settings.'

/**
 * One list of rows saved in this browser (localStorage), starting from `seed` the first time.
 * LifeOS is frontend-only, so this is the whole data layer for each module.
 */
export function useLocalCollection<T extends { id: string }>(name: string, seed: T[]) {
  const [rows, setRows] = useState<T[]>(() => readDemoList<T>(name, seed))
  const [error, setError] = useState<string | null>(null)
  const first = useRef(true)

  // Save after every change (the first render only reads).
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    setError(writeDemoList(name, rows) ? null : SAVE_FAILED)
  }, [name, rows])

  const add = useCallback((input: Omit<T, keyof StoredRow>): T => {
    const now = new Date().toISOString()
    // The spread adds exactly the StoredRow fields that Omit removed, so this is a T.
    const row = { ...input, id: crypto.randomUUID(), createdAt: now, updatedAt: now } as unknown as T
    setRows((prev) => [...prev, row])
    return row
  }, [])

  const update = useCallback((id: string, changes: Partial<Omit<T, keyof StoredRow>>) => {
    const now = new Date().toISOString()
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...changes, updatedAt: now } : r)))
  }, [])

  const remove = useCallback((id: string) => {
    setRows((prev) => prev.filter((r) => r.id !== id))
  }, [])

  /** Puts a removed row back where it was (for Undo). */
  const restore = useCallback((row: T, index: number) => {
    setRows((prev) => {
      if (prev.some((r) => r.id === row.id)) return prev
      const next = [...prev]
      next.splice(Math.min(index, next.length), 0, row)
      return next
    })
  }, [])

  return { rows, setRows, error, add, update, remove, restore }
}
