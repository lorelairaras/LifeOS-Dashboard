import { createContext, useContext } from 'react'
import type { Page } from '@/types'

export type PageChanges = Partial<Pick<Page, 'title' | 'icon' | 'content' | 'contentMd' | 'tags' | 'parentId'>>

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
  updatePage: (id: string, changes: PageChanges) => Promise<void>
  /** Deletes the page and all its sub-pages. */
  /** Resolves true when the page (and its sub-pages) is gone, false if the delete failed. */
  deletePage: (id: string) => Promise<boolean>
}

export const PagesContext = createContext<PagesContextValue | null>(null)

export function usePages(): PagesContextValue {
  const ctx = useContext(PagesContext)
  if (!ctx) throw new Error('usePages must be used inside <PagesProvider>')
  return ctx
}
