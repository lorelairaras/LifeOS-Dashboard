import PageIcon from '@/features/pages/components/PageIcon'
import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronRight, Plus } from 'lucide-react'
import { usePages } from '../pagesContext'
import { ancestors, childrenOf, pageTitle } from '../pageTree'
import type { Page } from '@/types'

const OPEN_KEY = 'lifeos-page-tree-open'

function readOpen(): Record<string, boolean> {
  try {
    return JSON.parse(localStorage.getItem(OPEN_KEY) ?? '{}') as Record<string, boolean>
  } catch {
    return {}
  }
}

interface PageTreeProps {
  onNavigate?: () => void
}

/** Notion-style page tree for the sidebar: expand, open and add sub-pages. */
export default function PageTree({ onNavigate }: PageTreeProps) {
  const { pages, createPage } = usePages()
  const navigate = useNavigate()
  const location = useLocation()
  const [open, setOpen] = useState<Record<string, boolean>>(readOpen)

  const persist = (next: Record<string, boolean>) => {
    try {
      localStorage.setItem(OPEN_KEY, JSON.stringify(next))
    } catch {
      // Blocked storage: the tree still works for this visit.
    }
    return next
  }

  // Keep the open page visible: expand all its ancestors.
  const currentId = location.pathname.match(/^\/dashboard\/pages\/([^/]+)/)?.[1]
  useEffect(() => {
    if (!currentId) return
    const chain = ancestors(pages, currentId)
    if (chain.some((p) => !open[p.id])) {
      setOpen((prev) => persist({ ...prev, ...Object.fromEntries(chain.map((p) => [p.id, true])) }))
    }
    // Only when the open page (or the tree) changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentId, pages.length])

  const toggle = (id: string) => setOpen((prev) => persist({ ...prev, [id]: !prev[id] }))

  const add = (parentId: string | null) => {
    const page = createPage({ parentId })
    if (parentId) setOpen((prev) => persist({ ...prev, [parentId]: true }))
    onNavigate?.()
    // Render the new page at once so typing goes to it, not the page still on screen.
    navigate(`/dashboard/pages/${page.id}`, { flushSync: true })
  }

  const renderLevel = (parentId: string | null, depth: number) => {
    const items = childrenOf(pages, parentId)
    if (items.length === 0) return null
    return (
      <ul aria-label={depth === 0 ? 'Pages' : undefined} className="flex flex-col gap-px">
        {items.map((page) => renderRow(page, depth))}
      </ul>
    )
  }

  const renderRow = (page: Page, depth: number) => {
    const hasChildren = pages.some((p) => p.parentId === page.id)
    const isOpen = Boolean(open[page.id])
    const title = pageTitle(page)
    return (
      <li key={page.id}>
        {/* Inline style: indent depends on nesting depth (unbounded). */}
        <div
          className="group flex min-h-[30px] items-center rounded pr-1 hover:bg-hover"
          style={{ paddingLeft: depth * 12 }}
        >
          {hasChildren ? (
            <button
              type="button"
              aria-expanded={isOpen}
              aria-label={isOpen ? `Collapse ${title}` : `Expand ${title}`}
              onClick={() => toggle(page.id)}
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted hover:bg-line"
            >
              <ChevronRight
                size={12}
                aria-hidden="true"
                className={`transition-transform ${isOpen ? 'rotate-90' : ''}`}
              />
            </button>
          ) : (
            <span aria-hidden="true" className="w-6 shrink-0" />
          )}
          <NavLink
            to={`/dashboard/pages/${page.id}`}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex min-w-0 flex-1 items-center gap-1.5 py-1 text-sm ${isActive ? 'font-medium text-ink' : 'text-sec hover:text-ink'}`
            }
          >
            <span aria-hidden="true" className="w-4 shrink-0 text-center text-sm leading-none">
              <PageIcon icon={page.icon} size={14} />
            </span>
            <span className="truncate">{title}</span>
          </NavLink>
          <button
            type="button"
            aria-label={`Add a page inside ${title}`}
            onClick={() => add(page.id)}
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-muted transition-opacity hover:bg-line hover:text-ink focus:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
          >
            <Plus size={13} aria-hidden="true" />
          </button>
        </div>
        {hasChildren && isOpen && renderLevel(page.id, depth + 1)}
      </li>
    )
  }

  return (
    <div>
      {renderLevel(null, 0)}
      <button
        type="button"
        onClick={() => add(null)}
        className="mt-px flex min-h-[30px] w-full items-center gap-2.5 rounded px-2 text-sm text-muted hover:bg-hover hover:text-ink"
      >
        <Plus size={15} strokeWidth={1.75} aria-hidden="true" />
        New page
      </button>
    </div>
  )
}
