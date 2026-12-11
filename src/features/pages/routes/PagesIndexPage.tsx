import PageIcon from '@/features/pages/components/PageIcon'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileText, Files, FolderInput, Plus, Search, Trash2 } from 'lucide-react'
import ImportFolderDialog from '@/features/pages/components/ImportFolderDialog'
import PageHeader from '@/components/PageHeader'
import Button from '@/components/Button'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useToast } from '@/hooks/useToast'
import EmptyState from '@/components/EmptyState'
import { usePages } from '../pagesContext'
import TemplatePicker from '../components/TemplatePicker'
import { templateTitle, type PageTemplate } from '../templates'
import { ancestors, descendantIds, pageMatches, pagePlainText, pageTitle } from '../pageTree'
import type { Page } from '@/types'

const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
function editedAgo(iso: string): string {
  const days = Math.round((new Date(iso).getTime() - Date.now()) / 86_400_000)
  return Math.abs(days) < 1 ? 'today' : relative.format(days, 'day')
}

/** Every page in one list, with search and tag filter. Replaces the old Notes screen. */
export default function PagesIndexPage() {
  const navigate = useNavigate()
  const { pages, loading, error, createPage, deletePage, restorePages } = usePages()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [importing, setImporting] = useState(false)
  const [tag, setTag] = useState<string | null>(null)
  const [deleting, setDeleting] = useState<Page | null>(null)

  const allTags = useMemo(() => [...new Set(pages.flatMap((p) => p.tags))].sort(), [pages])
  const visible = useMemo(
    () =>
      pages
        .filter((p) => (tag ? p.tags.includes(tag) : true))
        .filter((p) => pageMatches(p, query))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [pages, query, tag]
  )

  const fromTemplate = (t: PageTemplate) => {
    const page = createPage({
      title: templateTitle(t),
      icon: t.icon,
      tags: t.tags,
      content: t.content(),
    })
    navigate(`/dashboard/pages/${page.id}`, { flushSync: true })
  }

  const newPage = () => {
    const page = createPage()
    navigate(`/dashboard/pages/${page.id}`, { flushSync: true })
  }

  const deletingCount = deleting ? descendantIds(pages, deleting.id).length : 0

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={Files}
        title="Pages"
        description="Notes, plans and docs. Nest pages inside pages to keep things together."
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search pages"
            placeholder="Search titles, text and tags"
            className="h-9 w-full rounded border border-line bg-card pl-8 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none"
          />
        </div>
        <Button variant="secondary" onClick={() => setImporting(true)}>
          <FolderInput size={15} aria-hidden="true" />
          Import folder
        </Button>
        <Button onClick={newPage}>
          <Plus size={15} aria-hidden="true" />
          New page
        </Button>
      </div>

      {!loading && !query && !tag && (
        <div className="mb-5">
          <TemplatePicker variant="chips" heading="New from a template:" onPick={fromTemplate} />
        </div>
      )}

      {allTags.length > 0 && (
        <div className="mb-5 flex flex-wrap gap-1" role="group" aria-label="Filter by tag">
          <button
            type="button"
            aria-pressed={tag === null}
            onClick={() => setTag(null)}
            className={`rounded px-2 py-1 text-sm ${tag === null ? 'bg-mist font-medium text-accent' : 'text-sec hover:bg-hover hover:text-ink'}`}
          >
            All
          </button>
          {allTags.map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={tag === t}
              onClick={() => setTag(tag === t ? null : t)}
              className={`rounded px-2 py-1 text-sm ${tag === t ? 'bg-mist font-medium text-accent' : 'text-sec hover:bg-hover hover:text-ink'}`}
            >
              {t}
            </button>
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 rounded border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      {loading ? (
        <p role="status" className="py-12 text-sm text-muted">
          Loading pages…
        </p>
      ) : pages.length === 0 ? (
        <EmptyState
          icon={<FileText size={20} aria-hidden="true" />}
          title="No pages yet"
          description="Start with a blank page. Type / inside it for headings, lists and to-dos."
          action={{ label: 'New page', onClick: newPage }}
        />
      ) : visible.length === 0 ? (
        <p className="py-10 text-sm text-sec">
          No page matches{query ? ` “${query}”` : ''}
          {tag ? ` with the tag “${tag}”` : ''}. Try another word or tag.
        </p>
      ) : (
        <ul data-testid="page-list" className="divide-y divide-line border-y border-line">
          {visible.map((page) => {
            const path = ancestors(pages, page.id)
            const preview = pagePlainText(page).slice(0, 160)
            return (
              <li
                key={page.id}
                className="group relative flex items-start gap-3 py-3 pr-10 hover:bg-hover/50"
              >
                <span
                  aria-hidden="true"
                  className="mt-0.5 w-6 shrink-0 pl-1 text-center text-lg leading-none"
                >
                  <PageIcon icon={page.icon} size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  {path.length > 0 && (
                    <p className="truncate text-xs text-muted">
                      {path.map((p) => pageTitle(p)).join(' / ')}
                    </p>
                  )}
                  <Link
                    to={`/dashboard/pages/${page.id}`}
                    className="font-medium text-ink after:absolute after:inset-0 hover:underline"
                  >
                    {pageTitle(page)}
                  </Link>
                  {preview && <p className="mt-0.5 line-clamp-1 text-sm text-sec">{preview}</p>}
                  <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-muted">
                    {page.tags.map((t) => (
                      <span key={t} className="rounded bg-hover px-1.5 py-px text-sec">
                        {t}
                      </span>
                    ))}
                    <span>Edited {editedAgo(page.updatedAt)}</span>
                  </div>
                </div>
                <button
                  type="button"
                  aria-label={`Delete page ${pageTitle(page)}`}
                  onClick={() => setDeleting(page)}
                  className="absolute right-1 top-2.5 z-10 flex h-8 w-8 items-center justify-center rounded text-muted transition-opacity hover:bg-hover hover:text-bad focus:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this page?"
        message={
          deleting
            ? deletingCount > 0
              ? `“${pageTitle(deleting)}” and its ${deletingCount} sub-page${deletingCount === 1 ? '' : 's'} will be deleted. This can’t be undone.`
              : `“${pageTitle(deleting)}” will be deleted. This can’t be undone.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        onCancel={() => setDeleting(null)}
        onConfirm={() => {
          if (deleting) {
            void deletePage(deleting.id).then((removed) =>
              toast({
                message: 'Page deleted',
                action: { label: 'Undo', onClick: () => restorePages(removed) },
              })
            )
          }
          setDeleting(null)
        }}
      />
      <ImportFolderDialog isOpen={importing} onClose={() => setImporting(false)} />
    </div>
  )
}
