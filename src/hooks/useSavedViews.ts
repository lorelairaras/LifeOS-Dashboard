import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  cleanFilters,
  defaultFilters,
  matchingView,
  nameProblem,
  parseSavedViews,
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
 * `spec` must be stable (defined outside the component).
 */
export function useSavedViews(page: string, spec: FilterSpec, fallback: ViewModeId = 'table') {
  const k = keys(page)
  const [view, setViewState] = useState<ViewModeId>(() => {
    const v = read(k.view)
    return VIEW_MODES.includes(v as ViewModeId) ? (v as ViewModeId) : fallback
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

  const setView = useCallback((v: ViewModeId) => setViewState(v), [])
  const setFilter = useCallback(
    (key: string, value: string) => setFiltersState((f) => ({ ...f, [key]: value })),
    []
  )
  const clear = useCallback(() => setFiltersState(defaultFilters(spec)), [spec])

  const active = useMemo(() => matchingView(saved, view, filters), [saved, view, filters])

  /** Saves what is on screen; returns a message when the name cannot be used. */
  const save = useCallback(
    (name: string): string | null => {
      const problem = nameProblem(name, saved)
      if (problem) return problem
      setSaved((s) => [...s, { id: crypto.randomUUID(), name: name.trim(), view, filters }])
      return null
    },
    [saved, view, filters]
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

  /** Deletes a saved view and returns an Undo that puts it back in place. */
  const remove = useCallback(
    (id: string): (() => void) => {
      const index = saved.findIndex((s) => s.id === id)
      const item = saved[index]
      setSaved((s) => s.filter((x) => x.id !== id))
      return () => {
        if (!item) return
        setSaved((s) => {
          if (s.some((x) => x.id === item.id)) return s
          const next = [...s]
          next.splice(Math.min(index, next.length), 0, item)
          return next
        })
      }
    },
    [saved]
  )

  return { view, setView, filters, setFilter, clear, saved, active, save, apply, remove }
}
