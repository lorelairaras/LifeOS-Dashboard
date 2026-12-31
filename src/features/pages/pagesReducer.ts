import type { Page } from '@/types'
import { descendantIds } from './pageTree'

export type PageAction =
  | { type: 'SET'; payload: Page[] }
  | { type: 'ADD'; payload: Page }
  | { type: 'ADD_MANY'; payload: Page[] }
  | { type: 'UPDATE'; payload: { id: string; changes: Partial<Page> } }
  /** Removes the page and every page below it (mirrors ON DELETE CASCADE). */
  | { type: 'DELETE'; payload: string }

export function pagesReducer(state: Page[], action: PageAction): Page[] {
  switch (action.type) {
    case 'SET':
      return action.payload
    case 'ADD':
      return [...state, action.payload]
    case 'ADD_MANY':
      return [...state, ...action.payload]
    case 'UPDATE':
      if (!state.some((p) => p.id === action.payload.id)) return state
      return state.map((p) =>
        p.id === action.payload.id ? { ...p, ...action.payload.changes } : p
      )
    case 'DELETE': {
      const gone = new Set([action.payload, ...descendantIds(state, action.payload)])
      return state.filter((p) => !gone.has(p.id))
    }
    default:
      return state
  }
}

export const DEMO_PAGES_KEY = 'lifeos-demo-pages-v1'

/** Turns one stored row into a Page, filling safe defaults; null when it can't be a page. */
export function toPage(raw: unknown): Page | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as Record<string, unknown>
  if (typeof r.id !== 'string' || !r.id) return null
  const str = (v: unknown) => (typeof v === 'string' ? v : null)
  const now = new Date().toISOString()
  return {
    id: r.id,
    parentId: str(r.parentId),
    title: str(r.title) ?? '',
    icon: str(r.icon),
    content: Array.isArray(r.content) ? r.content : null,
    contentMd: str(r.contentMd),
    tags: Array.isArray(r.tags) ? r.tags.filter((t): t is string => typeof t === 'string') : [],
    position: typeof r.position === 'number' && Number.isFinite(r.position) ? r.position : 0,
    createdAt: str(r.createdAt) ?? now,
    updatedAt: str(r.updatedAt) ?? now,
  }
}

/** Turns stored text into pages; null when it is not a list. */
export function parsePages(raw: string): Page[] | null {
  try {
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return null
    const pages = parsed.map(toPage).filter((p): p is Page => p !== null)
    // A parent that no longer exists would hide the page from the tree: lift it to the top.
    const ids = new Set(pages.map((p) => p.id))
    return pages.map((p) => (p.parentId && !ids.has(p.parentId) ? { ...p, parentId: null } : p))
  } catch {
    return null
  }
}

/** Saves every page; false when storage is full or blocked (pages still work for this visit). */
export function writeDemoPages(pages: Page[]): boolean {
  try {
    localStorage.setItem(DEMO_PAGES_KEY, JSON.stringify(pages))
    return true
  } catch {
    return false
  }
}
