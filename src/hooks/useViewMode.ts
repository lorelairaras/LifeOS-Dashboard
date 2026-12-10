import { useCallback, useState } from 'react'

export type ViewMode = 'table' | 'board' | 'list'

const storageKey = (page: string) => `lifeos-view-${page}`

/** Remembers the Table/Board choice per page (spec AC-UI-03). */
export function useViewMode(page: string, fallback: ViewMode = 'table') {
  const [mode, setModeState] = useState<ViewMode>(() => {
    try {
      const saved = localStorage.getItem(storageKey(page))
      return saved === 'table' || saved === 'board' || saved === 'list' ? saved : fallback
    } catch {
      return fallback
    }
  })

  const setMode = useCallback(
    (next: ViewMode) => {
      setModeState(next)
      try {
        localStorage.setItem(storageKey(page), next)
      } catch {
        // Blocked storage: the choice still applies for this visit.
      }
    },
    [page]
  )

  return [mode, setMode] as const
}
