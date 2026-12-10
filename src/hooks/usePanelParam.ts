import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

/**
 * The record open in the side panel, kept in the address as `?open=<id>` (LIFE-PANEL-001).
 * Opening from a closed panel adds one history entry; switching records replaces it. So Back,
 * and Close, both return to the page as it was before the panel opened. Other address
 * parameters (filters, calendar view) are kept.
 */
export function usePanelParam(name = 'open') {
  const [params, setParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const openId = params.get(name)
  const openedHere = (location.state as { panel?: boolean } | null)?.panel === true

  const open = useCallback(
    (id: string) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          next.set(name, id)
          return next
        },
        { replace: openId !== null, state: { panel: true } }
      ),
    [name, openId, setParams]
  )

  const close = useCallback(() => {
    // Opened in the app: step back to the entry before it. Opened from a link: just drop it.
    if (openedHere) {
      navigate(-1)
      return
    }
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        next.delete(name)
        return next
      },
      { replace: true }
    )
  }, [name, openedHere, navigate, setParams])

  return { openId, open, close }
}
