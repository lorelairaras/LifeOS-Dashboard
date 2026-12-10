import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  appliedFilters,
  cleanFilters,
  defaultFilters,
  HIDDEN_IN_BOARD,
  isFiltered,
  matchingView,
  nameProblem,
  newViewId,
  parseSavedViews,
  restoreView,
  VIEW_MODES,
  type FilterSpec,
  type Filters,
  type SavedView,
  type ViewModeId,
} from '@/lib/savedViews'

const keys = (page: string) => ({
  view: `lifeos-view-${page}`, // same key as the earlier Table/Board choice, so it carries over
  filters: `lifeos-filters-${page}`,
  saved: `lifeos-saved-views-${page}`,
})

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Blocked storage: the choice still applies for this visit.
  }
}

/**
 * View, filters and saved views for one page, remembered in this browser (LIFE-VIEWS-001).
 * `spec` and `hiddenInBoard` must be stable (module constants).
 */
export function useSavedViews(
  page: string,
  spec: FilterSpec,
  hiddenInBoard: readonly string[] = HIDDEN_IN_BOARD
) {
  const k = keys(page)
  const [view, setViewState] = useState<ViewModeId>(() => {
    const v = read(k.view)
    return VIEW_MODES.includes(v as ViewModeId) ? (v as ViewModeId) : 'table'
  })
  const [filters, setFiltersState] = useState<Filters>(() => {
    try {
      return cleanFilters(spec, JSON.parse(read(k.filters) ?? 'null'))
    } catch {
      return defaultFilters(spec)
    }
  })
  const [saved, setSaved] = useState<SavedView[]>(() => parseSavedViews(spec, read(k.saved)))

  useEffect(() => write(k.view, view), [k.view, view])
  useEffect(() => write(k.filters, JSON.stringify(filters)), [k.filters, filters])
  useEffect(() => write(k.saved, JSON.stringify(saved)), [k.saved, saved])

  // Another tab changed the saved views: take its list, so neither tab overwrites the other.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === k.saved) setSaved(parseSavedViews(spec, e.newValue))
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [k.saved, spec])

  const setView = useCallback((v: ViewModeId) => setViewState(v), [])
  const setFilter = useCallback(
    (key: string, value: string) => setFiltersState((f) => ({ ...f, [key]: value })),
    []
  )
  const clear = useCallback(() => setFiltersState(defaultFilters(spec)), [spec])

  // What is really applied: Board ignores the filters it hides.
  const applied = useMemo(
    () => appliedFilters(spec, view, filters, hiddenInBoard),
    [spec, view, filters, hiddenInBoard]
  )
  const active = useMemo(() => matchingView(saved, view, applied), [saved, view, applied])

  /** Saves what is on screen; returns a message when the name cannot be used. */
  const save = useCallback(
    (name: string): string | null => {
      const problem = nameProblem(name, saved)
      if (problem) return problem
      setSaved((s) => [...s, { id: newViewId(), name: name.trim(), view, filters: applied }])
      return null
    },
    [saved, view, applied]
  )

  const apply = useCallback(
    (id: string) => {
      const v = saved.find((s) => s.id === id)
      if (!v) return
      setViewState(v.view)
      setFiltersState(cleanFilters(spec, v.filters))
    },
    [saved, spec]
  )

  /**
   * Deletes a saved view and returns an Undo. Undo works from storage, so it still applies after
   * leaving the page; it returns false when the view cannot come back (name taken, list full).
   */
  const remove = useCallback(
    (id: string): (() => boolean) => {
      const index = saved.findIndex((s) => s.id === id)
      const item = saved[index]
      const prevId = saved[index - 1]?.id ?? null
      const nextId = saved[index + 1]?.id ?? null
      const savedKey = k.saved
      setSaved((s) => s.filter((x) => x.id !== id))
      return () => {
        if (!item) return false
        const next = restoreView(parseSavedViews(spec, read(savedKey)), item, prevId, nextId)
        if (!next) return false
        write(savedKey, JSON.stringify(next))
        setSaved(next)
        return true
      }
    },
    [saved, spec, k.saved]
  )

  return {
    view,
    setView,
    filters,
    setFilter,
    clear,
    isFiltered: isFiltered(spec, applied),
    saved,
    active,
    save,
    apply,
    remove,
  }
}
