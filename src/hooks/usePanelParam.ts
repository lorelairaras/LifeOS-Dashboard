import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'

/**
 * The record open in the side panel, kept in the address as `?open=<id>` (LIFE-PANEL-001).
 * Opening adds a history entry, so Back closes the panel; closing replaces the entry.
 * Other address parameters (filters, calendar view) are kept.
 */
export function usePanelParam(name = 'open') {
  const [params, setParams] = useSearchParams()
  const openId = params.get(name)

  const open = useCallback(
    (id: string) =>
      setParams((prev) => {
        const next = new URLSearchParams(prev)
        next.set(name, id)
        return next
      }),
    [name, setParams]
  )

  const close = useCallback(
    () =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.delete(name)
          return next
        },
        { replace: true }
      ),
    [name, setParams]
  )

  return { openId, open, close }
}
