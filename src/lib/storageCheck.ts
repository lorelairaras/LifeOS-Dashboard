/** What saving looks like in this browser: working, blocked by settings, or full. */
export type StorageStatus = 'ok' | 'blocked' | 'full'

function isQuotaError(e: unknown): boolean {
  return (
    e instanceof DOMException &&
    (e.name === 'QuotaExceededError' || e.name === 'NS_ERROR_DOM_QUOTA_REACHED' || e.code === 22)
  )
}

/**
 * Whether this browser lets LifeOS save (LIFE-STATES-001). Storage can be blocked by browser
 * settings ("block site data") or be full. Writes and removes a test key, so it never leaves
 * anything behind.
 */
export function storageStatus(): StorageStatus {
  try {
    const key = 'lifeos-storage-check'
    localStorage.setItem(key, '1')
    localStorage.removeItem(key)
    return 'ok'
  } catch (e) {
    return isQuotaError(e) ? 'full' : 'blocked'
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
