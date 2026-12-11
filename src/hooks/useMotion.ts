import { useCallback, useSyncExternalStore } from 'react'

// Motion preference (LIFE-A11Y-001). "system" follows the operating system's reduced-motion
// setting; "reduced" turns non-essential motion off in LifeOS whatever the system says.
// index.html applies it before first paint as html[data-motion="reduced"].
export const MOTION_STORAGE_KEY = 'lifeos-motion'
export type MotionChoice = 'system' | 'reduced'
const CHANGE_EVENT = 'lifeos-motion-change'

function read(): MotionChoice {
  if (typeof document === 'undefined') return 'system'
  return document.documentElement.dataset.motion === 'reduced' ? 'reduced' : 'system'
}

export function applyMotion(choice: MotionChoice) {
  const root = document.documentElement
  if (choice === 'reduced') root.dataset.motion = 'reduced'
  else delete root.dataset.motion
  try {
    localStorage.setItem(MOTION_STORAGE_KEY, choice)
  } catch {
    // Storage can be blocked; the choice still applies for this visit.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** True when either LifeOS or the operating system asks for reduced motion. */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false
  return read() === 'reduced' || window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function subscribe(onChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== MOTION_STORAGE_KEY) return
    const root = document.documentElement
    if (e.newValue === 'reduced') root.dataset.motion = 'reduced'
    else delete root.dataset.motion
    onChange()
  }
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onStorage)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onStorage)
  }
}

export function useMotion() {
  const motion = useSyncExternalStore(subscribe, read, () => 'system' as MotionChoice)
  const setMotion = useCallback((m: MotionChoice) => applyMotion(m), [])
  return { motion, setMotion }
}
