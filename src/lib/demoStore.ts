// ============================================================
// The data layer: LifeOS is frontend-only, so every module keeps its rows in
// this browser's localStorage. Backups are plain JSON files the user downloads.
// Nothing here leaves the browser.
// ============================================================

import { unsavedRows } from './storedList'

const PREFIX = 'lifeos-demo-'
const VERSION = 'v1'

export function demoKey(name: string): string {
  return `${PREFIX}${name}-${VERSION}`
}

type Row = Record<string, unknown>

interface RowRule {
  /** Fields that must be non-empty strings, or the row is dropped. */
  required: string[]
  /** Fields reset to a default when missing or not one of the allowed values. */
  enums?: Record<string, { allowed: readonly string[]; fallback: string }>
  /** Fields that must be string arrays (default []). */
  lists?: string[]
  /** Optional text fields (default ""). */
  texts?: string[]
  /** Fields that must be numbers (row dropped otherwise). */
  numbers?: string[]
  /** Extra check on the whole row. */
  check?: (r: Row) => boolean
}

const DATE = /^\d{4}-\d{2}-\d{2}/

/** A calendar day that exists, as YYYY-MM-DD (rejects 2026-02-31). */
export const isRealDay = (v: unknown) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v
}

const wholeNumber = (v: unknown) => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Music and Watch & Read items share one shape. */
const SHELF_RULE: RowRule = {
  required: ['id', 'title', 'kind'],
  texts: ['creator', 'genre', 'where', 'notes'],
  lists: ['tags'],
  enums: { status: { allowed: ['want', 'active', 'done', 'paused', 'dropped'], fallback: 'want' } },
  check: (r) => {
    if (!wholeNumber(r.progress)) r.progress = 0
    if (!wholeNumber(r.total) || r.total === 0) r.total = null
    if (typeof r.total === 'number' && (r.progress as number) > r.total) r.progress = r.total
    if (!(Number.isInteger(r.rating) && (r.rating as number) >= 1 && (r.rating as number) <= 5))
      r.rating = null
    if (!(typeof r.lastTouched === 'string' && DATE.test(r.lastTouched))) r.lastTouched = null
    return true
  },
}

/** What each module's UI relies on. Restored or stored rows are cleaned against these before use. */
const RULES: Record<string, RowRule> = {
  tasks: {
    required: ['id', 'title'],
    enums: {
      status: { allowed: ['todo', 'in_progress', 'done', 'blocked'], fallback: 'todo' },
      priority: { allowed: ['low', 'medium', 'high', 'urgent'], fallback: 'medium' },
      category: {
        allowed: ['general', 'work', 'project', 'personal', 'career'],
        fallback: 'general',
      },
    },
  },
  prompts: {
    required: ['id', 'title', 'body'],
    lists: ['tags'],
    enums: {
      category: {
        allowed: [
          'frontend_development',
          'qa_testing',
          'documentation',
          'business_analysis',
          'product_planning',
          'resume_cover_letter',
          'daily_planning',
          'other',
        ],
        fallback: 'other',
      },
    },
  },
  jobs: {
    required: ['id', 'company', 'role'],
    enums: {
      status: {
        allowed: [
          'saved',
          'applied',
          'phone_screen',
          'assessment',
          'interviewing',
          'offer',
          'rejected',
          'closed',
        ],
        fallback: 'saved',
      },
    },
  },
  budget: {
    required: ['id', 'title', 'category'],
    numbers: ['amount'],
    enums: { type: { allowed: ['income', 'expense'], fallback: 'expense' } },
    check: (r) => typeof r.date === 'string' && DATE.test(r.date),
  },
  projects: {
    required: ['id', 'name'],
    lists: ['techStack'],
    enums: {
      status: { allowed: ['idea', 'in_progress', 'complete', 'archived'], fallback: 'idea' },
      visibility: { allowed: ['public', 'private'], fallback: 'private' },
    },
  },
  // LIFE-GOALS-001
  goals: {
    required: ['id', 'title'],
    texts: ['why'],
    lists: ['taskIds', 'projectIds'],
    enums: {
      period: { allowed: ['month', 'quarter', 'year'], fallback: 'quarter' },
      status: { allowed: ['active', 'paused', 'done'], fallback: 'active' },
    },
    check: (r) => {
      if (!isRealDay(r.targetDate)) r.targetDate = null
      return true
    },
  },
  habits: { required: ['id', 'name'] },
  'habit-checks': {
    required: ['id', 'habitId', 'date'],
    check: (r) => DATE.test(r.date as string),
  },
  // LIFE-FOOD-001
  food: {
    required: ['id', 'name'],
    lists: ['tags'],
    texts: ['cuisine', 'where', 'notes'],
    numbers: ['timesHad'],
    enums: {
      kind: { allowed: ['dish', 'restaurant', 'recipe'], fallback: 'dish' },
      status: { allowed: ['tried', 'want'], fallback: 'tried' },
    },
    check: (r) => {
      if (!(Number.isInteger(r.rating) && (r.rating as number) >= 1 && (r.rating as number) <= 5))
        r.rating = null
      if (!(typeof r.lastHad === 'string' && DATE.test(r.lastHad))) r.lastHad = null
      return true
    },
  },
  meals: {
    required: ['id', 'date', 'what'],
    lists: ['groups'],
    enums: { meal: { allowed: ['breakfast', 'lunch', 'dinner', 'snack'], fallback: 'lunch' } },
    check: (r) => {
      if (typeof r.foodId !== 'string') r.foodId = null
      return DATE.test(r.date as string)
    },
  },
  // LIFE-MUSIC-001, LIFE-WATCH-001
  music: SHELF_RULE,
  watch: SHELF_RULE,
  // LIFE-LIB-001: only web addresses are kept, so nothing else can become a clickable link.
  links: {
    required: ['id', 'title', 'url'],
    texts: ['description', 'collection', 'notes'],
    lists: ['tags'],
    check: (r) => {
      r.favourite = r.favourite === true
      r.visited = r.visited === true
      return /^https?:\/\/\S+$/i.test(r.url as string)
    },
  },
  'today-notes': {
    required: ['id'],
    check: (r) =>
      DATE.test(r.id as string) && typeof r.focus === 'string' && typeof r.reflection === 'string',
  },
}

/** Cleans one row for `name`; null when it can't be used. Unknown modules only need an id. */
export function cleanRow(name: string, raw: unknown): Row | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null
  const r: Row = { ...(raw as Row) }
  const rule = RULES[name] ?? { required: ['id'] }
  for (const k of rule.required) if (typeof r[k] !== 'string' || !(r[k] as string)) return null
  for (const k of rule.numbers ?? [])
    if (typeof r[k] !== 'number' || !Number.isFinite(r[k])) return null
  for (const [k, { allowed, fallback }] of Object.entries(rule.enums ?? {})) {
    if (!allowed.includes(r[k] as string)) r[k] = fallback
  }
  for (const k of rule.texts ?? []) if (typeof r[k] !== 'string') r[k] = ''
  for (const k of rule.lists ?? []) {
    r[k] = Array.isArray(r[k]) ? (r[k] as unknown[]).filter((v) => typeof v === 'string') : []
  }
  if (rule.check && !rule.check(r)) return null
  const now = new Date().toISOString()
  if (typeof r.createdAt !== 'string') r.createdAt = now
  return r
}

/** Turns stored text into rows for one module; null when it is not a list. Bad rows are dropped. */
export function parseDemoList<T extends { id: string }>(name: string, raw: string): T[] | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    return parsed
      .map((r) => cleanRow(name, r))
      .filter((r): r is Row => r !== null) as unknown as T[]
  } catch {
    return null
  }
}

/** Saved rows for one module, or `fallback` when nothing (valid) is stored. */
export function readDemoList<T extends { id: string }>(name: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(demoKey(name))
    return (raw && parseDemoList<T>(name, raw)) || fallback
  } catch {
    return fallback
  }
}

/** Saves one list. Returns false if the browser refused (storage full or blocked). */
export function writeDemoList(name: string, rows: unknown[]): boolean {
  try {
    localStorage.setItem(demoKey(name), JSON.stringify(rows))
    return true
  } catch {
    // The workspace still works for this visit.
    return false
  }
}

/** Clears every saved demo list (used by "Reset demo data"). */
export function clearDemoData(): void {
  try {
    const keys: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && (k.startsWith(PREFIX) || (TEXT_KEYS as readonly string[]).includes(k))) keys.push(k)
    }
    keys.forEach((k) => localStorage.removeItem(k))
  } catch {
    // Nothing to clear.
  }
}

/** Single text values saved outside the lists; backed up, restored and cleared with them. */
export const TEXT_KEYS = [
  'lifeos:next-week-focus',
  'lifeos:weekly-worked',
  'lifeos:weekly-drained',
] as const

/** Every list the browser-only workspace keeps (pages share the same key scheme). */
export const DEMO_LISTS = [
  'pages',
  'tasks',
  'prompts',
  'jobs',
  'budget',
  'projects',
  'habits',
  'habit-checks',
  'today-notes',
  'food',
  'meals',
  'music',
  'watch',
  'links',
  'goals',
] as const

export interface DemoBackup {
  app: 'lifeos'
  version: 1
  exportedAt: string
  data: Partial<Record<(typeof DEMO_LISTS)[number], unknown[]>>
  /** Free-text answers kept outside the lists (Weekly Review). Older backups have none. */
  texts?: Partial<Record<(typeof TEXT_KEYS)[number], string>>
}

/**
 * Snapshot of everything saved in this browser. A module the user never opened has no
 * saved list yet and is left out, so restoring keeps its example data. Changes the browser has
 * not stored yet are included, unless `storedOnly`.
 */
export function exportDemoData({ storedOnly = false } = {}): DemoBackup {
  const data: DemoBackup['data'] = {}
  for (const name of DEMO_LISTS) {
    const unsaved = storedOnly ? undefined : unsavedRows(demoKey(name))
    if (unsaved) {
      data[name] = unsaved
      continue
    }
    try {
      const raw = localStorage.getItem(demoKey(name))
      const parsed: unknown = raw ? JSON.parse(raw) : null
      if (Array.isArray(parsed)) data[name] = parsed
    } catch {
      // Skip an unreadable list rather than fail the whole backup.
    }
  }
  const texts: NonNullable<DemoBackup['texts']> = {}
  for (const key of TEXT_KEYS) {
    try {
      const v = localStorage.getItem(key)
      if (v !== null) texts[key] = v
    } catch {
      // Skip an unreadable value.
    }
  }
  return { app: 'lifeos', version: 1, exportedAt: new Date().toISOString(), data, texts }
}

const LIST_LABEL: Record<(typeof DEMO_LISTS)[number], string> = {
  pages: 'Pages',
  tasks: 'Tasks',
  prompts: 'Prompts',
  jobs: 'Jobs',
  budget: 'Budget',
  projects: 'Projects',
  habits: 'Habits',
  'habit-checks': 'Habit history',
  'today-notes': 'Daily notes',
  food: 'Food',
  meals: 'Meals',
  music: 'Music',
  watch: 'Watch & Read',
  links: 'Library',
  goals: 'Goals',
}

/**
 * Names of lists that hold saved rows here but are not in the backup, so restoring it would
 * lose them (an older backup has no Goals, for example). Empty when the file is not readable:
 * importDemoData reports that.
 */
export function listsLostByRestore(json: string): string[] {
  let backup: Partial<DemoBackup> | null
  try {
    backup = JSON.parse(json) as Partial<DemoBackup> | null
  } catch {
    return []
  }
  const data = backup?.data
  if (!data || typeof data !== 'object') return []
  const saved = exportDemoData()
  const lost = DEMO_LISTS.filter((n) => saved.data[n]?.length && !(n in data)).map(
    (n) => LIST_LABEL[n]
  )
  const texts = backup?.texts ?? {}
  if (TEXT_KEYS.some((k) => saved.texts?.[k] && typeof texts[k] !== 'string'))
    lost.push('Weekly Review answers')
  return lost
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
  // Check everything before writing anything, so a bad file changes nothing.
  const data = b.data as Record<string, unknown>
  const cleaned = new Map<string, unknown[]>()
  for (const name of DEMO_LISTS) {
    const rows = data[name]
    if (rows === undefined) continue
    if (!Array.isArray(rows)) throw new Error(`The "${name}" list in this backup is damaged.`)
    cleaned.set(
      name,
      rows.map((r) => cleanRow(name, r)).filter((r) => r !== null)
    )
  }
  if (cleaned.size === 0) throw new Error('This backup has no data in it.')
  const texts = new Map<string, string>()
  if (b.texts && typeof b.texts === 'object') {
    for (const key of TEXT_KEYS) {
      const v = (b.texts as Record<string, unknown>)[key]
      if (typeof v === 'string') texts.set(key, v)
    }
  }

  const previous = exportDemoData({ storedOnly: true })
  for (const name of DEMO_LISTS) {
    const rows = cleaned.get(name)
    // A list the backup leaves out goes back to the example data.
    if (!rows) {
      try {
        localStorage.removeItem(demoKey(name))
      } catch {
        // ignore
      }
      continue
    }
    if (!writeDemoList(name, rows)) {
      // Put back what was there, so a half-restored workspace never shows.
      for (const [n, r] of Object.entries(previous.data)) writeDemoList(n, r as unknown[])
      throw new Error('This browser has no room to restore the backup. Nothing was changed.')
    }
  }
  for (const key of TEXT_KEYS) {
    try {
      const v = texts.get(key)
      if (v === undefined) localStorage.removeItem(key)
      else localStorage.setItem(key, v)
    } catch {
      // Text answers are small; a failure here leaves the old answer in place.
    }
  }
  return cleaned.size
}

/** Empties every list, so the workspace starts blank instead of with example data. */
export function startBlankWorkspace(): void {
  for (const name of DEMO_LISTS) writeDemoList(name, [])
  for (const key of TEXT_KEYS) {
    try {
      localStorage.removeItem(key)
    } catch {
      // Nothing to clear.
    }
  }
}
