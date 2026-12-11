import { Suspense, lazy, useEffect, useId, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, X } from 'lucide-react'
import PageIcon from '@/features/pages/components/PageIcon'
import { pageTitle } from '@/features/pages/pageTree'
import type { Page } from '@/types'

const PageEditor = lazy(() => import('./PageEditor'))

interface ReferencePaneProps {
  /** The page being edited; it is not offered as a reference. */
  currentId: string
  pages: Page[]
  /** The page shown for reading, or null when none is chosen yet. */
  referenceId: string | null
  onChoose: (id: string) => void
  onClose: () => void
}

/**
 * Split view (LIFE-SPLIT-001): another page shown for reading beside the page you are editing.
 * Read-only, so only one copy of any page is ever being edited.
 */
export default function ReferencePane({
  currentId,
  pages,
  referenceId,
  onChoose,
  onClose,
}: ReferencePaneProps) {
  const selectId = useId()
  const selectRef = useRef<HTMLSelectElement>(null)
  // Opened with no page chosen yet: the list is the next thing to use.
  useEffect(() => {
    if (!referenceId) selectRef.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const reference = pages.find((p) => p.id === referenceId && p.id !== currentId) ?? null
  const choices = pages
    .filter((p) => p.id !== currentId)
    .sort((a, b) => pageTitle(a).localeCompare(pageTitle(b)))

  return (
    <aside
      aria-label={reference ? `Reading: ${pageTitle(reference)}` : 'Reading pane'}
      className="mt-10 rounded-lg border border-line bg-surface xl:sticky xl:top-4 xl:mt-0 xl:max-h-[calc(100vh-2rem)] xl:w-[42%] xl:shrink-0 xl:overflow-y-auto"
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        <label htmlFor={selectId} className="text-sm text-sec">
          Page to read
        </label>
        <select
          id={selectId}
          ref={selectRef}
          value={reference?.id ?? ''}
          onChange={(e) => e.target.value && onChoose(e.target.value)}
          className="min-h-[36px] min-w-0 flex-1 rounded border border-line bg-paper px-2 text-sm text-ink"
        >
          <option value="">Choose a page…</option>
          {choices.map((p) => (
            <option key={p.id} value={p.id}>
              {pageTitle(p)}
            </option>
          ))}
        </select>
        {reference && (
          <Link
            to={`/dashboard/pages/${reference.id}`}
            className="inline-flex min-h-[36px] items-center gap-1 rounded px-2 text-sm text-sec hover:bg-hover hover:text-ink"
          >
            <ExternalLink size={14} aria-hidden="true" />
            Open
          </Link>
        )}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reading pane"
          className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded text-sec hover:bg-hover hover:text-ink"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      {reference ? (
        <div className="py-3">
          <h2 className="mb-2 flex items-center gap-2 px-[var(--page-gutter)] text-lg font-semibold text-ink">
            {reference.icon && <PageIcon icon={reference.icon} size={18} />}
            {pageTitle(reference)}
          </h2>
          <Suspense
            fallback={
              <p role="status" className="px-[var(--page-gutter)] py-4 text-sm text-muted">
                Loading page…
              </p>
            }
          >
            {/* A link in the page being read opens in this pane, not in place of your page. */}
            <PageEditor
              key={reference.id}
              page={reference}
              onSave={() => undefined}
              readOnly
              onOpenPage={(id) => id !== currentId && onChoose(id)}
            />
          </Suspense>
        </div>
      ) : (
        <p className="px-4 py-8 text-sm text-sec">
          {referenceId && referenceId !== currentId
            ? 'That page no longer exists. Choose another page to read.'
            : 'Choose a page to read beside this one.'}
        </p>
      )}
    </aside>
  )
}
