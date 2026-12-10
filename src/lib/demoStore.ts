// ============================================================
// Demo-mode persistence: without a Supabase account, each module keeps its
// edits in this browser's localStorage so the demo survives a reload.
// Nothing here leaves the browser.
// ============================================================

const PREFIX = 'lifeos-demo-'
const VERSION = 'v1'

export function demoKey(name: string): string {
  return `${PREFIX}${name}-${VERSION}`
}

/** Saved rows for one module, or `fallback` when nothing (valid) is stored. Rows need a string id. */
export function readDemoList<T extends { id: string }>(name: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(demoKey(name))
    if (!raw) return fallback
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return fallback
    return parsed.filter(
      (r): r is T => !!r && typeof r === 'object' && typeof (r as { id?: unknown }).id === 'string'
    )
  } catch {
    return fallback
  }
}

export function writeDemoList(name: string, rows: unknown[]): void {
  try {
    localStorage.setItem(demoKey(name), JSON.stringify(rows))
  } catch {
    // Storage full or blocked: the demo still works for this visit.
  }
}

/** Clears every saved demo list (used by "Reset demo data"). */
export function clearDemoData(): void {
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k?.startsWith(PREFIX)) keys.push(k)
    }
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    // Nothing to clear.
  }
}

/** Every list the browser-only workspace keeps (pages share the same key scheme). */
export const DEMO_LISTS = ['pages', 'tasks', 'prompts', 'jobs', 'budget', 'projects', 'habits', 'habit-checks'] as const

export interface DemoBackup {
  app: 'lifeos'
  version: 1
  exportedAt: string
  data: Partial<Record<(typeof DEMO_LISTS)[number], unknown[]>>
}

/**
 * Snapshot of everything saved in this browser. A module the user never opened has no
 * saved list yet and is left out, so restoring keeps its example data.
 */
export function exportDemoData(): DemoBackup {
  const data: DemoBackup['data'] = {}
  for (const name of DEMO_LISTS) {
    try {
      const raw = localStorage.getItem(demoKey(name))
      const parsed: unknown = raw ? JSON.parse(raw) : null
      if (Array.isArray(parsed)) data[name] = parsed
    } catch {
      // Skip an unreadable list rather than fail the whole backup.
    }
  }
  return { app: 'lifeos', version: 1, exportedAt: new Date().toISOString(), data }
}

/** Replaces this browser's lists with a backup. Throws a readable Error if the file isn't one. */
export function importDemoData(json: string): number {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('This file is not a LifeOS backup (it is not valid JSON).')
  }
  const b = parsed as Partial<DemoBackup>
  if (!b || b.app !== 'lifeos' || b.version !== 1 || !b.data || typeof b.data !== 'object') {
    throw new Error('This file is not a LifeOS backup.')
  }
  let lists = 0
  for (const name of DEMO_LISTS) {
    const rows = (b.data as Record<string, unknown>)[name]
    if (Array.isArray(rows)) {
      writeDemoList(name, rows)
      lists++
    }
  }
  if (lists === 0) throw new Error('This backup has no data in it.')
  return lists
}

/** Empties every list, so the workspace starts blank instead of with example data. */
export function startBlankWorkspace(): void {
  for (const name of DEMO_LISTS) writeDemoList(name, [])
}
