import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import type { Page } from '@/types'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { fromDb, toDb, toDbUpdate } from '@/lib/supabaseHelpers'
import { useAuth } from '@/hooks/useAuth'
import { buildDemoPages } from './demoPages'
import { descendantIds, nextPosition } from './pageTree'
import { pagesReducer, readDemoPages, writeDemoPages, type PageAction } from './pagesReducer'
import { PagesContext, type PagesContextValue } from './pagesContext'

/** Holds every page for the dashboard, so the sidebar tree and page views share one copy. */
export function PagesProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id ?? null
  const remote = isSupabaseConfigured && Boolean(userId)
  const [pages, dispatch] = useReducer(pagesReducer, [])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // A synchronous mirror of state. Callbacks read it, and demo mode saves it at once,
  // so an edit flushed during page unload still reaches localStorage (no effect runs then).
  const pagesRef = useRef<Page[]>([])
  const remoteRef = useRef(remote)
  remoteRef.current = remote
  const apply = useCallback((action: PageAction) => {
    pagesRef.current = pagesReducer(pagesRef.current, action)
    dispatch(action)
    if (!remoteRef.current) writeDemoPages(pagesRef.current)
  }, [])

  // Remote writes for one page run in order, so an update never reaches the server
  // before that page's insert has finished.
  const queues = useRef(new Map<string, Promise<unknown>>())
  const enqueue = useCallback(<T,>(id: string, job: () => Promise<T>): Promise<T> => {
    const prev = queues.current.get(id) ?? Promise.resolve()
    const next = prev.then(job, job)
    queues.current.set(id, next)
    return next
  }, [])

  useEffect(() => {
    let cancelled = false
    queues.current.clear()
    // Never show one source's pages while another loads (demo → account, account → account).
    pagesRef.current = []
    dispatch({ type: 'SET', payload: [] })
    setError(null)
    if (!remote) {
      const loaded = readDemoPages() ?? buildDemoPages()
      pagesRef.current = loaded
      writeDemoPages(loaded)
      dispatch({ type: 'SET', payload: loaded })
      setLoading(false)
      return
    }
    setLoading(true)
    supabase
      .from('pages')
      .select('*')
      .order('position', { ascending: true })
      .then(({ data, error: err }) => {
        if (cancelled) return
        if (err) setError('Could not load your pages. Check your connection and reload.')
        else {
          const loaded = (data ?? []).map((r) => fromDb<Page>(r))
          pagesRef.current = loaded
          dispatch({ type: 'SET', payload: loaded })
        }
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [remote, userId])

  const createPage = useCallback<PagesContextValue['createPage']>(
    (input = {}) => {
      setError(null)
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
      if (remote && userId) {
        const row = toDb({ ...page, userId })
        void enqueue(page.id, async () => {
          const { error: err } = await supabase.from('pages').insert(row)
          if (err) {
            apply({ type: 'DELETE', payload: page.id })
            setError('Could not create the page. Try again.')
          }
        })
      }
      return page
    },
    [remote, userId, apply, enqueue]
  )

  const updatePage = useCallback<PagesContextValue['updatePage']>(
    async (id, changes) => {
      setError(null)
      const updatedAt = new Date().toISOString()
      // Optimistic: the editor must never wait on the network.
      apply({ type: 'UPDATE', payload: { id, changes: { ...changes, updatedAt } } })
      if (!remote) return
      await enqueue(id, async () => {
        const { data, error: err } = await supabase
          .from('pages')
          .update(toDbUpdate({ ...changes, updatedAt }))
          .eq('id', id)
          .select('id')
        // Zero rows means the page is gone (or not ours): the change was not saved.
        if (err || !data?.length) setError('Could not save your last change. Check your connection.')
      })
    },
    [remote, apply, enqueue]
  )

  const deletePage = useCallback<PagesContextValue['deletePage']>(
    async (id) => {
      setError(null)
      const gone = new Set([id, ...descendantIds(pagesRef.current, id)])
      const removed = pagesRef.current.filter((p) => gone.has(p.id))
      apply({ type: 'DELETE', payload: id })
      if (!remote) return true
      // Sub-pages go with it through ON DELETE CASCADE.
      const ok = await enqueue(id, async () => {
        const { error: err } = await supabase.from('pages').delete().eq('id', id)
        return !err
      })
      if (!ok) {
        // Put back only what this delete removed; pages created meanwhile stay.
        for (const p of removed) apply({ type: 'ADD', payload: p })
        setError('Could not delete the page. Try again.')
      }
      return ok
    },
    [remote, apply, enqueue]
  )

  const value = useMemo(
    () => ({ pages, loading, error, createPage, updatePage, deletePage }),
    [pages, loading, error, createPage, updatePage, deletePage]
  )
  return <PagesContext.Provider value={value}>{children}</PagesContext.Provider>
}
