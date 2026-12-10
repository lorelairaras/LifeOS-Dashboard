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
      for (const p of back) apply({ type: 'ADD', payload: p.parentId && !ids.has(p.parentId) ? { ...p, parentId: null } : p })
    },
    [apply]
  )

  const value = useMemo(
    () => ({ pages, loading: false, error, createPage, updatePage, deletePage, restorePages }),
    [pages, error, createPage, updatePage, deletePage, restorePages]
  )
  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
}
