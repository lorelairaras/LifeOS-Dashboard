import PageIcon from '@/features/pages/components/PageIcon'
import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import type { BlockNoteEditor } from '@blocknote/core'
import { ChevronRight, Columns2, Download, FilePlus2, Trash2, X } from 'lucide-react'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import IconPicker from '@/features/pages/components/IconPicker'
import ReferencePane from '@/features/pages/components/ReferencePane'
import TemplatePicker from '@/features/pages/components/TemplatePicker'
import { templateTitle, type PageTemplate } from '@/features/pages/templates'
import type { PartialBlock } from '@blocknote/core'
import { usePages } from '@/features/pages/pagesContext'
import {
  ancestors,
  childrenOf,
  descendantIds,
  exportFileName,
  pageTitle,
} from '@/features/pages/pageTree'
import type { Page } from '@/types'

const PageEditor = lazy(() => import('../components/PageEditor'))

function formatEdited(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function PageViewPage() {
  const { pageId = '' } = useParams()
  const navigate = useNavigate()
  const { pages, loading, error, createPage, updatePage, deletePage, restorePages } = usePages()
  const toast = useToast()
  const page = pages.find((p) => p.id === pageId)
  // Split view (LIFE-SPLIT-001): ?beside=<page id> shows another page for reading. Kept in the
  // address, so Back, a reload and "where I left off" keep it.
  const [params, setParams] = useSearchParams()
  const besideOpen = params.has('beside')
  const besideId = params.get('beside') || null
  const setBeside = (id: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (id === null) next.delete('beside')
        else next.set('beside', id)
        return next
      },
      { replace: besideOpen && id !== null }
    )

  if (loading) {
    return (
      <div role="status" aria-live="polite" className="py-20 text-sm text-muted">
        Loading page…
      </div>
    )
  }

  if (!page) {
    return (
      <div className="mx-auto max-w-[720px] py-16">
        <h1 className="page-title">Page not found</h1>
        <p className="mt-2 text-sec">This page doesn’t exist, or it was deleted.</p>
        <Link
          to="/dashboard/pages"
          className="mt-6 inline-block text-accent underline underline-offset-2"
        >
          Go to all pages
        </Link>
      </div>
    )
  }

  return (
    <div className={besideOpen ? 'xl:flex xl:items-start xl:gap-6' : undefined}>
      <PageView
        key={page.id}
        page={page}
        pages={pages}
        error={error}
        besideOpen={besideOpen}
        onOpenBeside={() => setBeside('')}
        onCreateChild={() => {
          const child = createPage({ parentId: page.id })
          // Render the new page at once, not as a background transition: otherwise the parent
          // stays on screen for a moment and a quickly typed title renames the parent.
          navigate(`/dashboard/pages/${child.id}`, { flushSync: true })
        }}
        onUpdate={updatePage}
        onDelete={async () => {
          const removed = await deletePage(page.id)
          navigate(page.parentId ? `/dashboard/pages/${page.parentId}` : '/dashboard/pages')
          toast({
            message: 'Page deleted',
            action: {
              label: 'Undo',
              onClick: () => {
                restorePages(removed)
                navigate(`/dashboard/pages/${page.id}`)
              },
            },
          })
        }}
      />
      {besideOpen && (
        <ReferencePane
          currentId={page.id}
          pages={pages}
          referenceId={besideId}
          onChoose={(id) => setBeside(id)}
          onClose={() => setBeside(null)}
        />
      )}
    </div>
  )
}

interface PageViewProps {
  page: Page
  pages: Page[]
  error: string | null
  onCreateChild: () => void
  onUpdate: ReturnType<typeof usePages>['updatePage']
  onDelete: () => Promise<void>
  besideOpen: boolean
  onOpenBeside: () => void
}

function PageView({
  page,
  pages,
  error,
  onCreateChild,
  onUpdate,
  onDelete,
  besideOpen,
  onOpenBeside,
}: PageViewProps) {
  const trail = ancestors(pages, page.id)
  const children = childrenOf(pages, page.id)
  const editorRef = useRef<BlockNoteEditor | null>(null)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [title, setTitle] = useState(page.title)
  const [tagDraft, setTagDraft] = useState('')

  // Title: local state for typing, saved shortly after the last key, and on leaving the page.
  const pendingTitle = useRef<string | null>(null)
  useEffect(() => {
    if (title === page.title) {
      pendingTitle.current = null
      return
    }
    pendingTitle.current = title
    const t = setTimeout(() => {
      pendingTitle.current = null
      void onUpdate(page.id, { title })
    }, 400)
    return () => clearTimeout(t)
  }, [title, page.id, page.title, onUpdate])
  useEffect(
    () => {
      const flushTitle = () => {
        if (pendingTitle.current !== null) {
          const t = pendingTitle.current
          pendingTitle.current = null
          void onUpdate(page.id, { title: t })
        }
      }
      // Closing the tab never unmounts React, so save there too.
      window.addEventListener('beforeunload', flushTitle)
      return () => {
        window.removeEventListener('beforeunload', flushTitle)
        flushTitle()
      }
    },
    // Unmount only (this view is keyed by page id).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  )

  useEffect(() => {
    document.title = `${pageTitle({ title })} · LifeOS`
    return () => {
      document.title = 'LifeOS'
    }
  }, [title])

  const saveContent = useCallback(
    (content: unknown[]) => void onUpdate(page.id, { content, contentMd: null }),
    [onUpdate, page.id]
  )

  const exportMarkdown = () => {
    const editor = editorRef.current
    if (!editor) return
    const body = editor.blocksToMarkdownLossy(editor.document)
    const md = `# ${pageTitle({ title })}\n\n${body}`
    const url = URL.createObjectURL(new Blob([md], { type: 'text/markdown;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = exportFileName({ title })
    a.click()
    // Some browsers start the download after click() returns; free the URL a moment later.
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const addTag = () => {
    const tag = tagDraft.trim().toLowerCase()
    setTagDraft('')
    if (tag && !page.tags.includes(tag)) void onUpdate(page.id, { tags: [...page.tags, tag] })
  }

  const subCount = descendantIds(pages, page.id).length

  // A brand-new page (no title, nothing written) offers templates, like Notion.
  // Hidden as soon as the user types, so the page never jumps under their cursor.
  const [touched, setTouched] = useState(false)

  // When the reading pane closes, continue from the button that opens it again, or from the
  // title where that button is hidden (narrow screens).
  const wasBesideOpen = useRef(besideOpen)
  useEffect(() => {
    if (wasBesideOpen.current && !besideOpen) {
      const button = document.querySelector<HTMLElement>('[data-open-beside]')
      if (button && button.offsetParent !== null) button.focus()
      else document.getElementById('page-title-input')?.focus()
    }
    wasBesideOpen.current = besideOpen
  }, [besideOpen])
  const isBlank =
    !touched &&
    !title &&
    Array.isArray(page.content) &&
    page.content.length === 0 &&
    !page.contentMd
  const applyTemplate = (t: PageTemplate) => {
    const next = templateTitle(t)
    setTitle(next)
    void onUpdate(page.id, {
      title: next,
      icon: page.icon ?? t.icon,
      tags: [...new Set([...page.tags, ...t.tags])],
    })
    const editor = editorRef.current
    // Replacing the blocks fires the editor's change event, which saves the content.
    if (editor) editor.replaceBlocks(editor.document, t.content() as PartialBlock[])
    // Editor still loading: store the content; it reads the page when it mounts.
    else void onUpdate(page.id, { content: t.content() })
    // The picker disappears; put the cursor where writing continues.
    if (editor) editor.focus()
    else document.getElementById('page-title-input')?.focus()
  }

  return (
    <article
      className={`mx-auto max-w-[860px] pb-24 ${besideOpen ? 'xl:min-w-0 xl:flex-1' : ''}`}
      aria-label={pageTitle({ title })}
    >
      {/* Top bar: where you are, and page actions */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-2">
        <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted">
            <li>
              <Link to="/dashboard/pages" className="rounded px-1 hover:bg-hover hover:text-ink">
                Pages
              </Link>
            </li>
            {trail.map((p) => (
              <li key={p.id} className="flex items-center gap-1">
                <ChevronRight size={12} aria-hidden="true" />
                <Link
                  to={`/dashboard/pages/${p.id}`}
                  className="max-w-[160px] truncate rounded px-1 hover:bg-hover hover:text-ink"
                >
                  {p.icon && <PageIcon icon={p.icon} size={12} className="mr-1 align-[-1px]" />}
                  {pageTitle(p)}
                </Link>
              </li>
            ))}
            <li className="flex items-center gap-1">
              <ChevronRight size={12} aria-hidden="true" />
              <span aria-current="page" className="max-w-[200px] truncate px-1 text-sec">
                {pageTitle({ title })}
              </span>
            </li>
          </ol>
        </nav>
        <div className="flex items-center gap-1">
          {!besideOpen && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onOpenBeside}
              className="hidden xl:inline-flex"
              data-open-beside
              title="Read another page beside this one"
            >
              <Columns2 size={14} aria-hidden="true" />
              Open beside
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={exportMarkdown}
            aria-label="Export page as Markdown"
          >
            <Download size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Export</span>
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmOpen(true)}
            aria-label="Delete page"
            className="hover:text-bad"
          >
            <Trash2 size={14} aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      {/* Icon, title, tags */}
      <header className="px-[var(--page-gutter)]">
        <IconPicker icon={page.icon} onChange={(icon) => void onUpdate(page.id, { icon })} />

        <label htmlFor="page-title-input" className="sr-only">
          Page title
        </label>
        <textarea
          id="page-title-input"
          rows={1}
          value={title}
          placeholder="Untitled"
          onChange={(e) => setTitle(e.target.value.replace(/\n/g, ''))}
          onKeyDown={(e) => {
            // Enter moves into the body, like Notion.
            if (e.key === 'Enter') {
              e.preventDefault()
              editorRef.current?.focus()
            }
          }}
          className="page-title block w-full resize-none overflow-hidden bg-transparent placeholder:text-muted/70 focus:outline-none [field-sizing:content]"
        />

        <div className="mt-3 flex flex-wrap items-center gap-1.5 text-sm">
          <span className="text-muted">Tags</span>
          {page.tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-0.5 rounded bg-mist px-1.5 py-px text-xs text-accent"
            >
              {tag}
              <button
                type="button"
                aria-label={`Remove tag ${tag}`}
                onClick={() => void onUpdate(page.id, { tags: page.tags.filter((t) => t !== tag) })}
                className="rounded hover:text-ink"
              >
                <X size={11} aria-hidden="true" />
              </button>
            </span>
          ))}
          <input
            value={tagDraft}
            onChange={(e) => setTagDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ',') {
                e.preventDefault()
                addTag()
              }
            }}
            onBlur={addTag}
            aria-label="Add a tag"
            placeholder="Add tag"
            className="w-24 rounded bg-transparent px-1 py-px text-xs text-ink placeholder:text-muted focus:bg-hover focus:outline-none"
          />
          <span className="ml-auto text-xs text-muted">Edited {formatEdited(page.updatedAt)}</span>
        </div>
      </header>

      {isBlank && (
        <div className="mt-5 px-[var(--page-gutter)]">
          {/* Cards on wider screens; a compact row on phones keeps the editor in view. */}
          <div className="hidden sm:block">
            <TemplatePicker
              variant="grid"
              heading="Start from a template, or just type below"
              onPick={applyTemplate}
            />
          </div>
          <div className="sm:hidden">
            <TemplatePicker
              variant="chips"
              heading="Start from a template:"
              onPick={applyTemplate}
            />
          </div>
        </div>
      )}

      <div className="mt-6 border-t border-line pt-4">
        <Suspense
          fallback={
            <p role="status" className="px-[var(--page-gutter)] py-6 text-sm text-muted">
              Loading editor…
            </p>
          }
        >
          <PageEditor
            page={page}
            onSave={saveContent}
            onReady={(ed) => (editorRef.current = ed)}
            onFirstEdit={() => setTouched(true)}
          />
        </Suspense>
      </div>

      {/* Sub-pages */}
      <section aria-labelledby="subpages-heading" className="mt-10 px-[var(--page-gutter)]">
        <h2
          id="subpages-heading"
          className="mb-2 border-b border-line pb-1.5 text-sm font-semibold text-ink"
        >
          Sub-pages
        </h2>
        {children.length > 0 && (
          <ul className="mb-1 flex flex-col">
            {children.map((child) => (
              <li key={child.id}>
                <Link
                  to={`/dashboard/pages/${child.id}`}
                  className="flex min-h-[36px] items-center gap-2 rounded px-2 text-sm text-ink hover:bg-hover"
                >
                  <span aria-hidden="true" className="w-5 text-center">
                    <PageIcon icon={child.icon} size={15} />
                  </span>
                  <span className="truncate underline decoration-line underline-offset-4">
                    {pageTitle(child)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          onClick={onCreateChild}
          className="flex min-h-[36px] w-full items-center gap-2 rounded px-2 text-sm text-muted hover:bg-hover hover:text-ink"
        >
          <FilePlus2 size={15} aria-hidden="true" />
          Add a sub-page
        </button>
      </section>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete this page?"
        message={
          subCount > 0
            ? `“${pageTitle({ title })}” and its ${subCount} sub-page${subCount === 1 ? '' : 's'} will be deleted. This can’t be undone.`
            : `“${pageTitle({ title })}” will be deleted. This can’t be undone.`
        }
        confirmLabel="Delete"
        variant="danger"
        onCancel={() => setConfirmOpen(false)}
        onConfirm={() => {
          setConfirmOpen(false)
          void onDelete()
        }}
      />
    </article>
  )
}
