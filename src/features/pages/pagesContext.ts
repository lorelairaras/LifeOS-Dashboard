import { createContext, useContext } from 'react'
import type { Page } from '@/types'

export type PageChanges = Partial<
  Pick<Page, 'title' | 'icon' | 'content' | 'contentMd' | 'tags' | 'parentId'>
>

export interface PagesContextValue {
  pages: Page[]
  loading: boolean
  error: string | null
  /** Creates a page and returns it at once (the id is made here, so callers can navigate). */
  createPage: (input?: {
    parentId?: string | null
    title?: string
    tags?: string[]
    icon?: string | null
    content?: unknown[]
  }) => Page
  /**
   * Saves the changes, or what a function makes of the newest page. Returns the page as it was
   * stored just before, or undefined (and saves nothing) when it no longer exists.
   */
  updatePage: (id: string, changes: PageChanges | ((page: Page) => PageChanges)) => Page | undefined
  /** Deletes the page and all its sub-pages; resolves with what was removed (for Undo). */
  deletePage: (id: string) => Promise<Page[]>
  /** Puts pages removed by deletePage back. */
  restorePages: (removed: Page[]) => void
  /** Adds imported pages in one save, optionally replacing an earlier import (LIFE-IMPORT-001). */
  importPages: (pages: Page[], replaceId?: string) => { ok: boolean; removed: Page[] }
}

export const PagesContext = createContext<PagesContextValue | null>(null)

export function usePages(): PagesContextValue {
  const ctx = useContext(PagesContext)
  if (!ctx) throw new Error('usePages must be used inside <PagesProvider>')
  return ctx
}
