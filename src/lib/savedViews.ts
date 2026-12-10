// ============================================================
// Saved views and remembered filters (LIFE-VIEWS-001). Pure helpers: parsing what was stored,
// checking names, and matching a saved view against what is on screen.
// ============================================================

export type ViewModeId = 'table' | 'board' | 'list'
export const VIEW_MODES: readonly ViewModeId[] = ['table', 'board', 'list']

/** A filter value is always a string ('all' or '' when unset). */
export type Filters = Record<string, string>

/** For each filter: its default and the values allowed (null allows any text, e.g. search). */
export type FilterSpec = Record<string, { initial: string; allowed: readonly string[] | null }>

export interface SavedView {
  id: string
  name: string
  view: ViewModeId
  filters: Filters
}

export const MAX_VIEWS = 12
export const MAX_NAME = 40
const MAX_SEARCH = 200

export function defaultFilters(spec: FilterSpec): Filters {
  return Object.fromEntries(Object.entries(spec).map(([k, s]) => [k, s.initial]))
}

/** Keeps only known filters with allowed values; anything else falls back to its default. */
export function cleanFilters(spec: FilterSpec, raw: unknown): Filters {
  const out = defaultFilters(spec)
  if (!raw || typeof raw !== 'object') return out
  for (const [k, s] of Object.entries(spec)) {
    const v = (raw as Record<string, unknown>)[k]
    if (typeof v !== 'string') continue
    if (s.allowed === null) out[k] = v.slice(0, MAX_SEARCH)
    else if (s.allowed.includes(v)) out[k] = v
  }
  return out
}

/** Parses the stored list; drops broken entries and duplicates, keeps at most MAX_VIEWS. */
export function parseSavedViews(spec: FilterSpec, raw: string | null): SavedView[] {
  let data: unknown
  try {
    data = raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
  if (!Array.isArray(data)) return []
  const seen = new Set<string>()
  const ids = new Set<string>()
  const out: SavedView[] = []
  for (const item of data) {
    if (!item || typeof item !== 'object') continue
    const { id, name, view, filters } = item as Record<string, unknown>
    if (typeof id !== 'string' || typeof name !== 'string') continue
    const trimmed = name.trim().slice(0, MAX_NAME)
    if (!trimmed || seen.has(trimmed.toLowerCase()) || ids.has(id)) continue
    if (!VIEW_MODES.includes(view as ViewModeId)) continue
    seen.add(trimmed.toLowerCase())
    ids.add(id)
    out.push({ id, name: trimmed, view: view as ViewModeId, filters: cleanFilters(spec, filters) })
    if (out.length === MAX_VIEWS) break
  }
  return out
}

/** Why a name cannot be used, or null when it can. */
export function nameProblem(name: string, existing: SavedView[]): string | null {
  const n = name.trim()
  if (!n) return 'Give the view a name.'
  if (n.length > MAX_NAME) return `Use ${MAX_NAME} characters or fewer.`
  if (existing.some((v) => v.name.toLowerCase() === n.toLowerCase()))
    return 'A view with this name already exists.'
  if (existing.length >= MAX_VIEWS)
    return `You can keep up to ${MAX_VIEWS} views here. Delete one first.`
  return null
}

/** The saved view that exactly matches what is on screen, if any. */
export function matchingView(
  views: SavedView[],
  view: ViewModeId,
  filters: Filters
): SavedView | undefined {
  return views.find(
    (v) => v.view === view && Object.keys(filters).every((k) => (v.filters[k] ?? '') === filters[k])
  )
}

export function isFiltered(spec: FilterSpec, filters: Filters): boolean {
  return Object.entries(spec).some(([k, s]) => filters[k] !== s.initial)
}

/** Case-insensitive match of a search box against any of the given texts. */
export function matchesSearch(query: string, ...texts: (string | undefined)[]): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  return texts.some((t) => t?.toLowerCase().includes(q))
}

// ---------------------------------------------------------------------------------------------
// Task list groups by due date (FR-VIEWS-02). Dates are local YYYY-MM-DD strings.

export type DueGroup = 'overdue' | 'today' | 'week' | 'later' | 'none' | 'past'
export const DUE_GROUPS: { id: DueGroup; label: string }[] = [
  { id: 'overdue', label: 'Overdue' },
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'Next 7 days' },
  { id: 'later', label: 'Later' },
  { id: 'none', label: 'No date' },
  { id: 'past', label: 'Done, earlier' },
]

function plusDays(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d + n)
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const dd = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${mm}-${dd}`
}

export function dueGroup(dueDate: string | undefined, done: boolean, today: string): DueGroup {
  const d = dueDate?.slice(0, 10)
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return 'none'
  if (d < today) return done ? 'past' : 'overdue'
  if (d === today) return 'today'
  if (d <= plusDays(today, 7)) return 'week'
  return 'later'
}

// ---------------------------------------------------------------------------------------------
// Review fixes (BUG-VIEWS-01, 02, 07).

/** Filters Board view hides because its columns already group by them. */
export const HIDDEN_IN_BOARD: readonly string[] = ['status']

/** The filters actually applied: in Board view the hidden ones are back at their default. */
export function appliedFilters(
  spec: FilterSpec,
  view: ViewModeId,
  filters: Filters,
  hiddenInBoard: readonly string[] = HIDDEN_IN_BOARD
): Filters {
  if (view !== 'board') return filters
  const out = { ...filters }
  for (const k of hiddenInBoard) if (spec[k]) out[k] = spec[k].initial
  return out
}

/**
 * Puts a deleted view back next to the neighbours it had. Returns null when its name is now in
 * use or the list is full, so Undo never breaks the name and count rules.
 */
export function restoreView(
  list: SavedView[],
  item: SavedView,
  prevId: string | null,
  nextId: string | null
): SavedView[] | null {
  if (list.some((v) => v.id === item.id)) return list
  if (nameProblem(item.name, list)) return null
  const next = [...list]
  const before = nextId ? next.findIndex((v) => v.id === nextId) : -1
  const after = prevId ? next.findIndex((v) => v.id === prevId) : -1
  const at = before !== -1 ? before : after !== -1 ? after + 1 : prevId ? next.length : 0
  next.splice(at, 0, item)
  return next
}

/** A unique id; falls back when crypto.randomUUID is unavailable (plain http on a LAN address). */
export function newViewId(): string {
  try {
    return crypto.randomUUID()
  } catch {
    return `v-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
  }
}
