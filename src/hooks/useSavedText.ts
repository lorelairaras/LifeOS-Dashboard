import { useCallback, useSyncExternalStore } from 'react'

const listeners = new Set<() => void>()
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  window.addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    window.removeEventListener('storage', listener)
  }
}

/** A single text value saved in this browser; empty when there is none. */
export function readSavedText(key: string): string {
  try {
    return localStorage.getItem(key) ?? ''
  } catch {
    return ''
  }
}

/** Returns false if the browser refused (storage full or blocked). */
export function writeSavedText(key: string, text: string): boolean {
  try {
    localStorage.setItem(key, text)
  } catch {
    return false
  }
  listeners.forEach((l) => l())
  return true
}

/** The saved text, kept up to date when this tab or another one changes it. */
export function useSavedText(key: string): string {
  return useSyncExternalStore(
    subscribe,
    useCallback(() => readSavedText(key), [key])
  )
}
