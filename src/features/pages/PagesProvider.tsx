import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import type { Page } from '@/types'
import { createStoredList, type StoredList } from '@/lib/storedList'
import { buildDemoPages } from './demoPages'
import { descendantIds, nextPosition } from './pageTree'
import { DEMO_PAGES_KEY, pagesReducer, parsePages, writeDemoPages } from './pagesReducer'
import { PagesContext, type PagesContextValue } from './pagesContext'

// One list for the whole visit: changes not stored yet outlive the layout that shows them.
let pagesList: StoredList<Page> | undefined

function openPages(): StoredList<Page> {
  if (pagesList) return pagesList
  // In the same form as pages read back from storage, so a later save rewrites nothing else.
  const examples = parsePages(JSON.stringify(buildDemoPages())) ?? []
  try {
    // First visit: store the example pages.
    if (localStorage.getItem(DEMO_PAGES_KEY) === null) writeDemoPages(examples)
  } catch {
    // Storage blocked: the pages still work for this visit.
  }
  pagesList = createStoredList(DEMO_PAGES_KEY, parsePages, examples)
  return pagesList
}

/**
 * Holds every page for the dashboard, so the sidebar tree and page views share one copy. Saved in
 * this browser at once, so an edit flushed while the tab closes is still stored.
 */
export function PagesProvider({ children }: { children: React.ReactNode }) {
  const [list] = useState(openPages)
  const pages = useSyncExternalStore(list.subscribe, () => list.rows)
  const error = useSyncExternalStore(list.subscribe, () => list.error)

  const createPage = useCallback<PagesContextValue['createPage']>(
    (input = {}) => {
      const now = new Date().toISOString()
      const parentId = input.parentId ?? null
      list.refresh()
      const page: Page = {
        id: crypto.randomUUID(),
        parentId,
        title: input.title ?? '',
        icon: input.icon ?? null,
        content: input.content ?? [],
        contentMd: null,
        tags: input.tags ?? [],
        position: nextPosition(list.rows, parentId),
        createdAt: now,
        updatedAt: now,
      }
      list.change((rows) => pagesReducer(rows, { type: 'ADD', payload: page }))
      return page
    },
    [list]
  )

  const updatePage = useCallback<PagesContextValue['updatePage']>(
    (id, changes) => {
      const updatedAt = new Date().toISOString()
      list.refresh()
      const before = list.rows.find((p) => p.id === id)
      if (!before) return undefined
      const made = typeof changes === 'function' ? changes(before) : changes
      list.change((rows) =>
        pagesReducer(rows, { type: 'UPDATE', payload: { id, changes: { ...made, updatedAt } } })
      )
      return before
    },
    [list]
  )

  const deletePage = useCallback<PagesContextValue['deletePage']>(
    async (id) => {
      list.refresh()
      const gone = new Set([id, ...descendantIds(list.rows, id)])
      const removed = list.rows.filter((p) => gone.has(p.id))
      list.change((rows) => pagesReducer(rows, { type: 'DELETE', payload: id }))
      return removed
    },
    [list]
  )

  const restorePages = useCallback<PagesContextValue['restorePages']>(
    (removed) =>
      void list.change((rows) => {
        const back = removed.filter((p) => !rows.some((q) => q.id === p.id))
        if (back.length === 0) return rows
        const ids = new Set([...rows, ...back].map((p) => p.id))
        // A parent deleted since then would hide the page from the tree: lift it to the top.
        const placed = back.map((p) =>
          p.parentId && !ids.has(p.parentId) ? { ...p, parentId: null } : p
        )
        return pagesReducer(rows, { type: 'ADD_MANY', payload: placed })
      }),
    [list]
  )

  // LIFE-IMPORT-001: add many pages in one save. When `replaceId` is given, that page and its
  // sub-pages are removed in the same save. Nothing changes if the browser refuses to store it.
  const importPages = useCallback<PagesContextValue['importPages']>(
    (newPages, replaceId) => {
      let removed: Page[] = []
      const ok = list.change(
        (rows) => {
          let next = rows
          if (replaceId) {
            const gone = new Set([replaceId, ...descendantIds(rows, replaceId)])
            removed = rows.filter((p) => gone.has(p.id))
            next = pagesReducer(next, { type: 'DELETE', payload: replaceId })
          }
          return pagesReducer(next, { type: 'ADD_MANY', payload: newPages })
        },
        { atomic: true }
      )
      return ok ? { ok, removed } : { ok, removed: [] }
    },
    [list]
  )

  const value = useMemo(
    () => ({
      pages,
      loading: false,
      error,
      createPage,
      updatePage,
      deletePage,
      restorePages,
      importPages,
    }),
    [pages, error, createPage, updatePage, deletePage, restorePages, importPages]
  )
  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
}
