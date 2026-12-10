import { useCallback, useMemo, useReducer, useRef, useState } from 'react'
import type { Page } from '@/types'
import { SAVE_FAILED } from '@/hooks/useLocalCollection'
import { buildDemoPages } from './demoPages'
import { descendantIds, nextPosition } from './pageTree'
import { pagesReducer, readDemoPages, writeDemoPages, type PageAction } from './pagesReducer'
import { PagesContext, type PagesContextValue } from './pagesContext'

function loadPages(): Page[] {
  const loaded = readDemoPages() ?? buildDemoPages()
  writeDemoPages(loaded)
  return loaded
}

/** Holds every page for the dashboard, so the sidebar tree and page views share one copy. Saved in this browser. */
export function PagesProvider({ children }: { children: React.ReactNode }) {
  const [initial] = useState(loadPages)
  const [pages, dispatch] = useReducer(pagesReducer, initial)
  const [error, setError] = useState<string | null>(null)

  // A synchronous mirror of state, saved at once, so an edit flushed during page
  // unload still reaches localStorage (no effect runs then).
  const pagesRef = useRef<Page[]>(initial)
  const apply = useCallback((action: PageAction) => {
    pagesRef.current = pagesReducer(pagesRef.current, action)
    dispatch(action)
    setError(writeDemoPages(pagesRef.current) ? null : SAVE_FAILED)
  }, [])

  const createPage = useCallback<PagesContextValue['createPage']>(
    (input = {}) => {
      const now = new Date().toISOString()
      const parentId = input.parentId ?? null
      const page: Page = {
        id: crypto.randomUUID(),
        parentId,
        title: input.title ?? '',
        icon: input.icon ?? null,
        content: input.content ?? [],
        contentMd: null,
        tags: input.tags ?? [],
        position: nextPosition(pagesRef.current, parentId),
        createdAt: now,
        updatedAt: now,
      }
      apply({ type: 'ADD', payload: page })
      return page
    },
    [apply]
  )

  const updatePage = useCallback<PagesContextValue['updatePage']>(
    async (id, changes) => {
      apply({ type: 'UPDATE', payload: { id, changes: { ...changes, updatedAt: new Date().toISOString() } } })
    },
    [apply]
  )

  const deletePage = useCallback<PagesContextValue['deletePage']>(
    async (id) => {
      const gone = new Set([id, ...descendantIds(pagesRef.current, id)])
      const removed = pagesRef.current.filter((p) => gone.has(p.id))
      apply({ type: 'DELETE', payload: id })
      return removed
    },
    [apply]
  )

  const restorePages = useCallback<PagesContextValue['restorePages']>(
    (removed) => {
      const back = removed.filter((p) => !pagesRef.current.some((q) => q.id === p.id))
      const ids = new Set([...pagesRef.current, ...back].map((p) => p.id))
      // A parent deleted since then would hide the page from the tree: lift it to the top.
      if (back.length === 0) return
      apply({ type: 'ADD_MANY', payload: back.map((p) => (p.parentId && !ids.has(p.parentId) ? { ...p, parentId: null } : p)) })
    },
    [apply]
  )

  // LIFE-IMPORT-001: add many pages in one save. When `replaceId` is given, that page and its
  // sub-pages are removed in the same save. Nothing changes if the browser refuses to store it.
  const importPages = useCallback<PagesContextValue['importPages']>((newPages, replaceId) => {
    let next = pagesRef.current
    let removed: Page[] = []
    if (replaceId) {
      const gone = new Set([replaceId, ...descendantIds(next, replaceId)])
      removed = next.filter((p) => gone.has(p.id))
      next = pagesReducer(next, { type: 'DELETE', payload: replaceId })
    }
    next = pagesReducer(next, { type: 'ADD_MANY', payload: newPages })
    if (!writeDemoPages(next)) return { ok: false, removed: [] }
    pagesRef.current = next
    dispatch({ type: 'SET', payload: next })
    setError(null)
    return { ok: true, removed }
  }, [])

  const value = useMemo(
    () => ({ pages, loading: false, error, createPage, updatePage, deletePage, restorePages, importPages }),
    [pages, error, createPage, updatePage, deletePage, restorePages, importPages]
  )
  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
}
