import { useCallback, useEffect, useSyncExternalStore } from 'react'

// Layout density (LIFE-DENSITY-001, UX-12). Scales the workspace's base text size, and with it
// all spacing (the styles are in rem). A percentage keeps the browser's own text-size setting.
// Applied to the workspace only: html[data-density] is set while the workspace is open, and
// index.html sets it before first paint on workspace addresses.
export const DENSITY_STORAGE_KEY = 'lifeos-density'
export type Density = 'compact' | 'comfortable' | 'spacious'
const CHANGE_EVENT = 'lifeos-density-change'

export function readDensity(): Density {
  try {
    const v = localStorage.getItem(DENSITY_STORAGE_KEY)
    return v === 'compact' || v === 'spacious' ? v : 'comfortable'
  } catch {
    return 'comfortable'
  }
}

function applyToPage(d: Density) {
  const root = document.documentElement
  if (d === 'comfortable') delete root.dataset.density
  else root.dataset.density = d
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === DENSITY_STORAGE_KEY) onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useDensity() {
  const density = useSyncExternalStore(subscribe, readDensity, () => 'comfortable' as Density)
  const setDensity = useCallback((d: Density) => {
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, d)
    } catch {
      // Storage blocked: the choice applies for this visit only.
    }
    applyToPage(d)
    window.dispatchEvent(new Event(CHANGE_EVENT))
  }, [])
  return { density, setDensity }
}

/** Keeps the page's density in step while the workspace is open, and removes it on leaving. */
export function useApplyDensity() {
  const { density } = useDensity()
  useEffect(() => {
    applyToPage(density)
  }, [density])
  useEffect(
    () => () => {
      delete document.documentElement.dataset.density
    },
    []
  )
}
