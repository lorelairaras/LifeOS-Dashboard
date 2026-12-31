import { useCallback, useRef, useState } from 'react'

/**
 * The row a form starts from, held still while the user types (LIFE-PANEL-001).
 * The stored row can change under an open form (a tick elsewhere, another tab, an older Undo).
 * This keeps the copy taken when `id` changed, until `refresh(id)` is called (after the panel's
 * own save or Undo), so a save can tell what was edited here. A refresh for a record that is no
 * longer open is ignored. A record deleted elsewhere keeps its last copy, so the form stays.
 */
export function useFrozenRow<T>(id: string | null, row: T | undefined) {
  const [version, setVersion] = useState(0)
  const held = useRef<{ id: string | null; version: number; row: T | undefined }>({
    id: null,
    version: 0,
    row: undefined,
  })
  const h = held.current
  if (h.id !== id) held.current = { id, version, row }
  else if (row && (!h.row || h.version !== version)) held.current = { id, version, row }
  const openId = useRef(id)
  openId.current = id
  const refresh = useCallback((changedId: string) => {
    if (openId.current === changedId) setVersion((v) => v + 1)
  }, [])
  return { frozen: held.current.row, refresh }
}
