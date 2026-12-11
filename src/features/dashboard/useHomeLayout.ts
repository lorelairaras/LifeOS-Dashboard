import { useCallback, useSyncExternalStore } from 'react'
import { HOME_LAYOUT_KEY, normalizeHomeLayout, type HomeLayout } from './homeLayout'

const CHANGE_EVENT = 'lifeos-home-layout-change'

// Cached by the stored text, so useSyncExternalStore gets the same object until it changes.
let lastRaw: string | null | undefined
let lastLayout: HomeLayout = normalizeHomeLayout(null)
// Used when storage is blocked: changes still apply for this visit.
let memory: HomeLayout | null = null

function read(): HomeLayout {
  if (memory) return memory
  let raw: string | null = null
  try {
    raw = localStorage.getItem(HOME_LAYOUT_KEY)
  } catch {
    raw = null
  }
  if (raw !== lastRaw) {
    lastRaw = raw
    let parsed: unknown = null
    try {
      parsed = raw ? JSON.parse(raw) : null
    } catch {
      parsed = null
    }
    lastLayout = normalizeHomeLayout(parsed)
  }
  return lastLayout
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === HOME_LAYOUT_KEY) onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

/** The Home layout for this browser (LIFE-HOME-001). */
export function useHomeLayout() {
  const layout = useSyncExternalStore(subscribe, read, read)
  const setLayout = useCallback((next: HomeLayout | null) => {
    try {
      if (next) localStorage.setItem(HOME_LAYOUT_KEY, JSON.stringify(next))
      else localStorage.removeItem(HOME_LAYOUT_KEY)
      memory = null
    } catch {
      // Storage blocked: keep the change for this visit; the connection notice says it is not saved.
      memory = next ?? normalizeHomeLayout(null)
    }
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return { layout, setLayout }
}
