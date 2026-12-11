import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Where LifeOS opens (LIFE-RESUME-001): the home page, or the last page you had open.
// Stored on this device only; the last page is a path inside the workspace, never data.
export const START_KEY = 'lifeos-start-page'
export const LAST_PAGE_KEY = 'lifeos-last-page'
export type StartChoice = 'home' | 'last'
const CHANGE_EVENT = 'lifeos-start-change'

function readChoice(): StartChoice {
  try {
    return localStorage.getItem(START_KEY) === 'last' ? 'last' : 'home'
  } catch {
    return 'home'
  }
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === START_KEY) onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useStartPage() {
  const start = useSyncExternalStore(subscribe, readChoice, () => 'home' as StartChoice)
  const setStart = useCallback((choice: StartChoice) => {
    try {
      localStorage.setItem(START_KEY, choice)
    } catch {
      // Storage blocked: the choice cannot be kept; the connection notice already says so.
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return { start, setStart }
}

/** A saved path is used only if it is a workspace page (not the home page itself). */
export function isResumablePath(path: string | null): path is string {
  return (
    !!path &&
    path.startsWith('/dashboard/') &&
    !path.startsWith('/dashboard/dev-') &&
    !/[\s\\]/.test(path) &&
    !path.startsWith('//')
  )
}

// Only the first page of a visit may be replaced; later visits to Home stay on Home.
let firstPageOfVisit = true

/**
 * Remembers the current workspace page, and on opening LifeOS at Home moves to the last page
 * when the owner chose that in Settings.
 */
export function useResumePlace() {
  const location = useLocation()
  const navigate = useNavigate()
  const path = location.pathname + location.search

  useEffect(() => {
    const first = firstPageOfVisit
    firstPageOfVisit = false
    if (first && location.pathname === '/dashboard' && readChoice() === 'last') {
      let saved: string | null = null
      try {
        saved = localStorage.getItem(LAST_PAGE_KEY)
      } catch {
        saved = null
      }
      if (isResumablePath(saved)) {
        navigate(saved, { replace: true })
        return
      }
    }
    try {
      localStorage.setItem(LAST_PAGE_KEY, path)
    } catch {
      // Storage blocked: nothing to remember.
    }
    // Runs on every page change; navigate is stable.
  }, [path, location.pathname, navigate])
}

/** For tests only: start a new visit. */
export function resetVisitForTests() {
  firstPageOfVisit = true
}
