import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { Page } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { fromDb, toDb, toDbUpdate } from '@/lib/supabaseHelpers'
import { useAuth } from '@/hooks/useAuth'
import { buildDemoPages } from './demoPages'
import { nextPosition } from './pageTree'
import { pagesReducer, readDemoPages, writeDemoPages } from './pagesReducer'
import { PagesContext, type PagesContextValue } from './pagesContext'


/** Holds every page for the dashboard, so the sidebar tree and page views share one copy. */
export function PagesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const remote = isSupabaseConfigured && Boolean(user)
  const [pages, dispatch] = useReducer(pagesReducer, [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  // True only once demo pages are in state. A ref would flip in the same commit as the
  // load, so the save effect would run with the initial [] and wipe the saved pages.
  const [demoHydrated, setDemoHydrated] = useState(false)

  useEffect(() => {
    if (!remote) {
      dispatch({ type: 'SET', payload: readDemoPages() ?? buildDemoPages() })
      setDemoHydrated(true)
      setLoading(false)
      return
    }
    setDemoHydrated(false)
    setLoading(true)
    supabase
      .from('pages')
      .select('*')
      .order('position', { ascending: true })
      .then(({ data, error: err }) => {
        if (err) setError('Could not load your pages. Check your connection and reload.')
        else dispatch({ type: 'SET', payload: (data ?? []).map((r) => fromDb<Page>(r)) })
        setLoading(false)
      })
  }, [remote])

  // Demo mode: keep pages in this browser so writing survives a reload.
  useEffect(() => {
    if (!remote && demoHydrated) writeDemoPages(pages)
  }, [pages, remote, demoHydrated])

  // Latest pages for callbacks without re-creating them on every keystroke.
  const pagesRef = useRef(pages)
  pagesRef.current = pages

  const createPage = useCallback<PagesContextValue['createPage']>(
    (input = {}) => {
      setError(null)
      const now = new Date().toISOString()
      const parentId = input.parentId ?? null
      const page: Page = {
        id: crypto.randomUUID(),
        parentId,
        title: input.title ?? '',
        icon: null,
        content: [],
        contentMd: null,
        tags: input.tags ?? [],
        position: nextPosition(pagesRef.current, parentId),
        createdAt: now,
        updatedAt: now,
      }
      dispatch({ type: 'ADD', payload: page })
      if (remote && user) {
        const row = toDb({ ...page, userId: user.id })
        void supabase
          .from('pages')
          .insert(row)
          .then(({ error: err }) => {
            if (err) {
              dispatch({ type: 'DELETE', payload: page.id })
              setError('Could not create the page. Try again.')
            }
          })
      }
      return page
    },
    [remote, user]
  )

  const updatePage = useCallback<PagesContextValue['updatePage']>(
    async (id, changes) => {
      setError(null)
      const updatedAt = new Date().toISOString()
      // Optimistic: the editor must never wait on the network.
      dispatch({ type: 'UPDATE', payload: { id, changes: { ...changes, updatedAt } } })
      if (!remote) return
      const { error: err } = await supabase
        .from('pages')
        .update(toDbUpdate({ ...changes, updatedAt }))
        .eq('id', id)
      if (err) setError('Could not save your last change. Check your connection.')
    },
    [remote]
  )

  const deletePage = useCallback<PagesContextValue['deletePage']>(
    async (id) => {
      setError(null)
      const snapshot = pagesRef.current
      dispatch({ type: 'DELETE', payload: id })
      if (!remote) return
      // Sub-pages go with it through ON DELETE CASCADE.
      const { error: err } = await supabase.from('pages').delete().eq('id', id)
      if (err) {
        dispatch({ type: 'SET', payload: snapshot })
        setError('Could not delete the page. Try again.')
      }
    },
    [remote]
  )

  const value = useMemo(
    () => ({ pages, loading, error, createPage, updatePage, deletePage }),
    [pages, loading, error, createPage, updatePage, deletePage]
  )
  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
}

