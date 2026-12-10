import { useCallback, useRef, useState } from 'react'

/**
 * The row a form starts from, held still while the user types (LIFE-PANEL-001).
 * The stored row can change under an open form (a tick elsewhere, another tab, an older Undo);
 * passing it straight in would reset the form and lose unsaved typing. This keeps the copy taken
 * when `id` changed, until `refresh()` is called (after the panel's own Undo).
 */
export function useFrozenRow<T>(id: string | null, row: T | undefined) {
  const [version, setVersion] = useState(0)
  const held = useRef<{ key: string; row: T | undefined }>({ key: '', row: undefined })
  const key = `${id ?? ''}:${version}`
  if (held.current.key !== key) held.current = { key, row }
  const refresh = useCallback(() => setVersion((v) => v + 1), [])
  return { frozen: held.current.row, formKey: key, refresh }
}
