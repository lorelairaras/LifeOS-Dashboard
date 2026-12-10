import { useCallback, useSyncExternalStore } from 'react'

// Which sidebar modules the user has hidden (by route path). Kept in this browser;
// a hidden module is still reachable by URL and by Ctrl+K.

const KEY = 'lifeos-hidden-modules'
const EVENT = 'lifeos-hidden-modules-change'

// Used when storage is blocked, so the choice still applies until the page reloads.
let memory = '[]'

function read(): string {
  try {
    return localStorage.getItem(KEY) ?? memory
  } catch {
    return memory
  }
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange) // other tabs
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

function parse(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw)
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []
  } catch {
    return []
  }
}

export function useHiddenModules(): { hidden: string[]; setHidden: (path: string, hide: boolean) => void } {
  // The raw string is the snapshot, so React only re-renders when it really changes.
  const raw = useSyncExternalStore(subscribe, read, () => '[]')
  const hidden = parse(raw)
  const setHidden = useCallback((path: string, hide: boolean) => {
    const next = new Set(parse(read()))
    if (hide) next.add(path)
    else next.delete(path)
    memory = JSON.stringify([...next])
    try {
      localStorage.setItem(KEY, memory)
    } catch {
      // Blocked storage: the choice lasts until reload.
    }
    window.dispatchEvent(new Event(EVENT))
  }, [])
  return { hidden, setHidden }
}
