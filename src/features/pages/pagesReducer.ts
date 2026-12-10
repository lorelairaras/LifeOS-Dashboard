import type { Page } from '@/types'
import { descendantIds } from './pageTree'

export type PageAction =
  | { type: 'SET'; payload: Page[] }
  | { type: 'ADD'; payload: Page }
  | { type: 'UPDATE'; payload: { id: string; changes: Partial<Page> } }
  /** Removes the page and every page below it (mirrors ON DELETE CASCADE). */
  | { type: 'DELETE'; payload: string }

export function pagesReducer(state: Page[], action: PageAction): Page[] {
  switch (action.type) {
    case 'SET':
      return action.payload
    case 'ADD':
      return [...state, action.payload]
    case 'UPDATE':
      return state.map((p) => (p.id === action.payload.id ? { ...p, ...action.payload.changes } : p))
    case 'DELETE': {
      const gone = new Set([action.payload, ...descendantIds(state, action.payload)])
      return state.filter((p) => !gone.has(p.id))
    }
    default:
      return state
  }
}

export const DEMO_PAGES_KEY = 'lifeos-demo-pages-v1'

/** Reads demo pages saved in this browser; null when none or unreadable. */
export function readDemoPages(): Page[] | null {
  try {
    const raw = localStorage.getItem(DEMO_PAGES_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? (parsed as Page[]) : null
  } catch {
    return null
  }
}

export function writeDemoPages(pages: Page[]): void {
  try {
    localStorage.setItem(DEMO_PAGES_KEY, JSON.stringify(pages))
  } catch {
    // Storage full or blocked: pages still work for this visit.
  }
}
