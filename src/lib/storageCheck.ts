/**
 * Whether this browser lets LifeOS save (LIFE-STATES-001). Storage can be blocked by browser
 * settings ("block site data"), some private modes, or a full quota. Writes and removes a test
 * key, so it never leaves anything behind.
 */
export function storageAvailable(): boolean {
  try {
    const key = 'lifeos-storage-check'
    localStorage.setItem(key, '1')
    localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

/** A unique id; falls back when crypto.randomUUID is unavailable (plain http on a LAN address). */
export function newId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}
