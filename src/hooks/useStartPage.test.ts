import { describe, expect, it } from 'vitest'
import { isResumablePath } from './useStartPage'

// LIFE-RESUME-001. Only workspace pages are reopened; nothing that leaves the app.
describe('isResumablePath', () => {
  it('TC-RESUME-001: accepts workspace pages and refuses everything else', () => {
    expect(isResumablePath('/dashboard/tasks')).toBe(true)
    expect(isResumablePath('/dashboard/tasks?open=abc')).toBe(true)
    expect(isResumablePath('/dashboard/pages/demo-page-welcome')).toBe(true)
    expect(isResumablePath('/dashboard')).toBe(false) // home: nothing to resume
    expect(isResumablePath('/dashboard/dev-crash')).toBe(false)
    expect(isResumablePath('/')).toBe(false)
    expect(isResumablePath('https://example.org/dashboard/tasks')).toBe(false)
    expect(isResumablePath('//example.org/dashboard/')).toBe(false)
    expect(isResumablePath('/dashboard/\\example.org')).toBe(false)
    expect(isResumablePath(null)).toBe(false)
  })
})
