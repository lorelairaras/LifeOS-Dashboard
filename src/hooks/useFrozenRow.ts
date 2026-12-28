import { useCallback, useRef, useState } from 'react'

/**
 * The row a form starts from, held still while the user types (LIFE-PANEL-001).
 * The stored row can change under an open form (a tick elsewhere, another tab, an older Undo);
 * passing it straight in would reset the form and lose unsaved typing. This keeps the copy taken
 * when `id` changed, until `refresh(id)` is called (after the panel's own Undo). A refresh for a
 * record that is no longer open is ignored, so a late Undo never clears another record's form.
 */
export function useFrozenRow<T>(id: string | null, row: T | undefined) {
  const [version, setVersion] = useState(0)
  const held = useRef<{ key: string; row: T | undefined }>({ key: '', row: undefined })
  const key = `${id ?? ''}:${version}`
  if (held.current.key !== key) held.current = { key, row }
  const openId = useRef(id)
  openId.current = id
  const refresh = useCallback((changedId: string) => {
    if (openId.current === changedId) setVersion((v) => v + 1)
  }, [])
  /** Marks fields as saved, so the next comparison starts from them. The form is not reset. */
  const markSaved = useCallback((saved: Partial<T>) => {
    if (held.current.row) held.current.row = { ...held.current.row, ...saved }
  }, [])
  return { frozen: held.current.row, formKey: key, refresh, markSaved }
}
