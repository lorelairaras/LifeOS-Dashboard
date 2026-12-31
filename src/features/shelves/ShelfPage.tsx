import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, Sparkles } from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import DeletedNotice from '@/components/DeletedNotice'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import Select from '@/components/Select'
import ConfirmDialog from '@/components/ConfirmDialog'
import Tabs from '@/components/Tabs'
import { tabPanelProps } from '@/components/tabs.utils'
import { RatingStars } from '@/components/RatingInput'
import { useSaveEdit } from '@/hooks/useSaveEdit'
import { useToast } from '@/hooks/useToast'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { localIsoDate } from '@/features/habits/utils/dates'
import { agoText, daysBetween } from '@/utils/relativeDays'
import ShelfForm from './ShelfForm'
import { suggestFromShelf, unitOf } from './shelfSuggestions'
import type { ShelfConfig, ShelfInput, ShelfItem, ShelfStatus } from './shelfTypes'

type Tab = 'next' | 'library'
type Sort = 'recent' | 'rating' | 'title'

const isWebLink = (s: string) => /^https?:\/\/\S+$/i.test(s.trim())

/**
 * One page for a personal shelf: Music (LIFE-MUSIC-001) or Watch & Read (LIFE-WATCH-001).
 * "Next up" comes from the owner's own list on this device; nothing is looked up online.
 */
export default function ShelfPage({
  config,
  icon,
}: {
  config: ShelfConfig
  icon: React.ElementType
}) {
  const toast = useToast()
  const {
    rows: items,
    error,
    add,
    update,
    remove,
  } = useLocalCollection<ShelfItem>(config.name, config.seed)
  const saveEdit = useSaveEdit<ShelfItem, ShelfInput>(update, { tidiedLists: ['tags'] })
  const today = localIsoDate()
  const tabsId = `shelf-${config.name}`

  const [tab, setTab] = useState<Tab>('next')
  const [statusFilter, setStatusFilter] = useState<ShelfStatus | 'all'>('all')
  const [kindFilter, setKindFilter] = useState('all')
  const [sort, setSort] = useState<Sort>('recent')
  const [editing, setEditing] = useState<ShelfItem | 'new' | null>(null)
  const [deleting, setDeleting] = useState<ShelfItem | null>(null)

  const suggestions = useMemo(() => suggestFromShelf(config, items, today), [config, items, today])
  const genres = useMemo(
    () => [...new Set(items.map((i) => i.genre.trim()).filter(Boolean))].sort(),
    [items]
  )
  const statusLabel = (s: ShelfStatus) => config.statuses.find((x) => x.id === s)?.label ?? s
  const kindLabel = (k: string) => config.kinds.find((x) => x.id === k)?.label ?? k

  const library = useMemo(() => {
    const rows = items.filter(
      (i) =>
        (statusFilter === 'all' || i.status === statusFilter) &&
        (kindFilter === 'all' || i.kind === kindFilter)
    )
    const by: Record<Sort, (a: ShelfItem, b: ShelfItem) => number> = {
      recent: (a, b) => (b.lastTouched ?? b.createdAt).localeCompare(a.lastTouched ?? a.createdAt),
      rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.title.localeCompare(b.title),
      title: (a, b) => a.title.localeCompare(b.title),
    }
    return rows.sort(by[sort])
  }, [items, statusFilter, kindFilter, sort])

  const meta = (i: ShelfItem) => [kindLabel(i.kind), i.creator, i.genre].filter(Boolean).join(' · ')

  const progressText = (i: ShelfItem) => {
    const unit = unitOf(config, i)
    if (!unit) return null
    return i.total !== null ? `${i.progress} / ${i.total} ${unit}s` : `${i.progress} ${unit}s`
  }

  /**
   * +1 episode or chapter (or "listened today" for kinds without a unit). Undo reverses this one
   * step, and only while the item still shows its result: undoing an older step after newer
   * ones changes nothing, so several open toasts can never rewind progress out of order.
   */
  const step = (i: ShelfItem) => {
    const before = { progress: i.progress, status: i.status, lastTouched: i.lastTouched }
    const unit = unitOf(config, i)
    let after: typeof before
    let message: string
    if (unit) {
      const progress = i.total !== null ? Math.min(i.progress + 1, i.total) : i.progress + 1
      const finished = i.total !== null && progress >= i.total
      after = { progress, lastTouched: today, status: finished ? 'done' : 'active' }
      message = finished
        ? `Finished ${i.title}. Rate it from the library.`
        : `${i.title}: ${unit} ${progress} done`
    } else {
      after = {
        progress: i.progress,
        lastTouched: today,
        status: i.status === 'want' ? 'done' : i.status,
      }
      message = `${i.title}: ${config.touchedVerb} today`
    }
    update(i.id, after)
    const unchanged = (cur: ShelfItem) =>
      cur.progress === after.progress &&
      cur.status === after.status &&
      cur.lastTouched === after.lastTouched
    toast({
      message,
      action: {
        label: 'Undo',
        onClick: () => update(i.id, (cur) => (unchanged(cur) ? before : null)),
      },
    })
  }

  const stepLabel = (i: ShelfItem) => {
    const unit = unitOf(config, i)
    return unit ? `+1 ${unit}` : config.touchLabel
  }

  const save = (data: ShelfInput) => {
    if (editing && editing !== 'new') {
      if (!saveEdit(editing, data, `Saved ${data.title}`)) return
    } else {
      add(data)
      toast({ message: `Added ${data.title}` })
    }
    setEditing(null)
  }

  const confirmDelete = () => {
    if (deleting) {
      const undo = remove(deleting.id)
      toast({ message: `Deleted ${deleting.title}`, action: { label: 'Undo', onClick: undo } })
    }
    setDeleting(null)
  }

  const where = (i: ShelfItem) =>
    !i.where ? null : isWebLink(i.where) ? (
      <a
        href={i.where.trim()}
        target="_blank"
        rel="noopener noreferrer"
        className="text-accent underline-offset-2 hover:underline"
      >
        Open link
      </a>
    ) : (
      <span>{i.where}</span>
    )

  return (
    <div className="mx-auto max-w-[1100px]">
      <PageHeader
        icon={icon}
        title={config.title}
        description={config.description}
        action={{
          label: 'Add',
          onClick: () => setEditing('new'),
          icon: <Plus size={16} aria-hidden="true" />,
        }}
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-error/30 bg-error/10 px-3 py-2 text-sm text-error"
        >
          {error}
        </div>
      )}

      <Tabs<Tab>
        idBase={tabsId}
        label={`${config.title} views`}
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'next', label: 'Next up', badge: suggestions.length || undefined },
          { id: 'library', label: 'Library', badge: items.length },
        ]}
      />

      {tab === 'next' && (
        <section {...tabPanelProps(tabsId, 'next')} className="outline-none">
          {suggestions.length === 0 ? (
            <div className="rounded-panel border border-dashed border-line px-6 py-10">
              <Sparkles size={28} className="mb-3 text-muted" aria-hidden="true" />
              <h2 className="text-base font-medium text-ink">No suggestions yet</h2>
              <p className="mt-1 max-w-prose text-sm text-sec">{config.emptyHint}</p>
              <Button className="mt-4" onClick={() => setEditing('new')}>
                Add
              </Button>
            </div>
          ) : (
            <ol className="grid gap-3 sm:grid-cols-2" aria-label="Suggestions">
              {suggestions.map(({ item: i, reason }) => (
                <li
                  key={i.id}
                  className="flex flex-col rounded-panel border border-line bg-card p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="truncate text-[15px] font-medium text-ink">{i.title}</h2>
                      <p className="mt-0.5 truncate text-xs text-muted">{meta(i)}</p>
                    </div>
                    {i.rating !== null && <RatingStars value={i.rating} />}
                  </div>
                  <p className="mt-3 flex-1 text-sm text-sec">{reason}</p>
                  <div className="mt-3 flex items-center gap-2">
                    <Button
                      size="sm"
                      onClick={() => step(i)}
                      aria-label={`${stepLabel(i)}: ${i.title}`}
                    >
                      {stepLabel(i)}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setEditing(i)}
                      aria-label={`Edit ${i.title}`}
                    >
                      Edit
                    </Button>
                    <span className="ml-auto text-xs text-muted">{where(i)}</span>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {tab === 'library' && (
        <section
          {...tabPanelProps(tabsId, 'library')}
          aria-label="Library"
          className="outline-none"
        >
          <div className="mb-3 flex flex-wrap gap-2">
            <div className="w-48">
              <Select
                aria-label="Status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as ShelfStatus | 'all')}
                options={[
                  { value: 'all', label: 'Every status' },
                  ...config.statuses.map((s) => ({ value: s.id, label: s.label })),
                ]}
              />
            </div>
            <div className="w-40">
              <Select
                aria-label="Kind"
                value={kindFilter}
                onChange={(e) => setKindFilter(e.target.value)}
                options={[
                  { value: 'all', label: 'Every kind' },
                  ...config.kinds.map((k) => ({ value: k.id, label: k.label })),
                ]}
              />
            </div>
            <div className="w-44">
              <Select
                aria-label="Sort by"
                value={sort}
                onChange={(e) => setSort(e.target.value as Sort)}
                options={[
                  { value: 'recent', label: 'Most recent first' },
                  { value: 'rating', label: 'Best rated first' },
                  { value: 'title', label: 'Title A–Z' },
                ]}
              />
            </div>
          </div>

          {library.length === 0 ? (
            <p className="rounded-panel border border-dashed border-line px-6 py-10 text-sm text-sec">
              {items.length === 0 ? config.emptyHint : 'Nothing matches these filters.'}
            </p>
          ) : (
            <ul
              className="divide-y divide-line rounded-panel border border-line bg-card"
              aria-label={`${config.title} library`}
            >
              {library.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 px-4 py-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{i.title}</p>
                    <p className="truncate text-xs text-muted">{meta(i)}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-sec">
                    <span className="rounded-full bg-mist px-2 py-0.5 text-ink">
                      {statusLabel(i.status)}
                    </span>
                    {progressText(i) && <span className="tabular-nums">{progressText(i)}</span>}
                    {i.status !== 'want' && <RatingStars value={i.rating} />}
                    {i.lastTouched && (
                      <span className="hidden md:inline">
                        {agoText(daysBetween(i.lastTouched, today))}
                      </span>
                    )}
                    {i.status !== 'dropped' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => step(i)}
                        aria-label={`${stepLabel(i)}: ${i.title}`}
                      >
                        {stepLabel(i)}
                      </Button>
                    )}
                    <div className="flex">
                      <button
                        type="button"
                        onClick={() => setEditing(i)}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Edit ${i.title}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(i)}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Delete ${i.title}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <Modal
        isOpen={editing !== null}
        onClose={() => setEditing(null)}
        title={editing && editing !== 'new' ? `Edit ${editing.title}` : `Add to ${config.title}`}
        maxWidth="max-w-xl"
      >
        {editing !== null && (
          <>
            {editing !== 'new' && !items.some((i) => i.id === editing.id) && <DeletedNotice />}
            <ShelfForm
              config={config}
              initial={editing === 'new' ? undefined : editing}
              genres={genres}
              onSubmit={save}
              onCancel={() => setEditing(null)}
            />
          </>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
        title="Delete"
        message={`Delete "${deleting?.title}"?`}
        confirmLabel="Delete"
        variant="danger"
      />
    </div>
  )
}
