import { afterEach, describe, expect, it, vi } from 'vitest'
import { isLoadError } from './loadError'
import { newId, storageStatus } from './storageCheck'

// LIFE-STATES-001. Synthetic values only.
afterEach(() => vi.unstubAllGlobals())

describe('interface state helpers', () => {
  it('TC-STATES-001: recognises a page that failed to download, and nothing else', () => {
    expect(
      isLoadError(new TypeError('Failed to fetch dynamically imported module: /assets/Budget.js'))
    ).toBe(true)
    expect(isLoadError(new TypeError('Importing a module script failed.'))).toBe(true) // Safari
    expect(isLoadError(new Error('error loading dynamically imported module'))).toBe(true) // Firefox
    const chunk = new Error('Loading chunk 4 failed')
    chunk.name = 'ChunkLoadError'
    expect(isLoadError(chunk)).toBe(true)
    // Vite, when a page's stylesheet fails to download.
    expect(isLoadError(new Error('Unable to preload CSS for /assets/PageEditor.css'))).toBe(true)
    expect(isLoadError(new Error('Cannot read properties of undefined'))).toBe(false)
    expect(isLoadError('Failed to fetch dynamically imported module')).toBe(false)
    expect(isLoadError(null)).toBe(false)
  })

  it('TC-STATES-002: tells working, blocked and full storage apart, and leaves nothing behind', () => {
    const data = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      setItem: (k: string, v: string) => data.set(k, v),
      removeItem: (k: string) => data.delete(k),
    })
    expect(storageStatus()).toBe('ok')
    expect(data.size).toBe(0)

    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new DOMException('denied', 'SecurityError')
      },
      removeItem: () => undefined,
    })
    expect(storageStatus()).toBe('blocked')

    vi.stubGlobal('localStorage', undefined) // storage missing altogether
    expect(storageStatus()).toBe('blocked')

    // Full is told apart from blocked, because the advice differs.
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw new DOMException('full', 'QuotaExceededError')
      },
      removeItem: () => undefined,
    })
    expect(storageStatus()).toBe('full')
  })

  it('TC-STATES-003: makes unique ids even without crypto.randomUUID', () => {
    vi.stubGlobal('crypto', {})
    const ids = new Set(Array.from({ length: 200 }, () => newId()))
    expect(ids.size).toBe(200)
    expect([...ids][0]).toMatch(/^id-/)
  })
})
