import { useMemo, useState } from 'react'
import {
  Library,
  Plus,
  ClipboardPaste,
  Search,
  Star,
  Pencil,
  Trash2,
  ExternalLink,
  Check,
} from 'lucide-react'
import PageHeader from '@/components/PageHeader'
import DeletedNotice from '@/components/DeletedNotice'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import Select from '@/components/Select'
import ConfirmDialog from '@/components/ConfirmDialog'
import { useSaveEdit } from '@/hooks/useSaveEdit'
import { useToast } from '@/hooks/useToast'
import { useLocalCollection } from '@/hooks/useLocalCollection'
import { newId } from '@/lib/storageCheck'
import LinkForm from './LinkForm'
import PasteListDialog from './PasteListDialog'
import { siteName, type ParsedLink } from './linkImport'
import type { LinkInput, LinkItem } from './libraryTypes'
import { LINK_SEED } from './librarySeed'

type Pending = { kind: 'new' } | { kind: 'edit'; link: LinkItem } | { kind: 'paste' } | null

/** Link library (LIFE-LIB-001): your own index of sites and tools, saved in this browser. */
export default function LibraryPage() {
  const {
    rows: links,
    setRows,
    error,
    add,
    update,
    remove,
  } = useLocalCollection<LinkItem>('links', LINK_SEED)
  const toast = useToast()
  const saveEdit = useSaveEdit<LinkItem, LinkInput>(update, { tidiedLists: ['tags'] })
  const [query, setQuery] = useState('')
  const [collection, setCollection] = useState('all')
  const [favouritesOnly, setFavouritesOnly] = useState(false)
  const [pending, setPending] = useState<Pending>(null)
  const [deleting, setDeleting] = useState<LinkItem | null>(null)

  const collections = useMemo(
    () =>
      [...new Set(links.map((l) => l.collection).filter(Boolean))].sort((a, b) =>
        a.localeCompare(b)
      ),
    [links]
  )

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase()
    return links.filter(
      (l) =>
        (collection === 'all' || l.collection === collection) &&
        (!favouritesOnly || l.favourite) &&
        (!q ||
          [l.title, l.description, l.url, l.collection, ...l.tags].some((f) =>
            f.toLowerCase().includes(q)
          ))
    )
  }, [links, query, collection, favouritesOnly])

  const groups = useMemo(() => {
    const m = new Map<string, LinkItem[]>()
    for (const l of shown) {
      const list = m.get(l.collection)
      if (list) list.push(l)
      else m.set(l.collection, [l])
    }
    return [...m.entries()]
      .sort(([a], [b]) => (a === '' ? 1 : b === '' ? -1 : a.localeCompare(b)))
      .map(
        ([name, list]) => [name, [...list].sort((a, b) => a.title.localeCompare(b.title))] as const
      )
  }, [shown])

  const save = (data: LinkInput) => {
    if (pending?.kind === 'edit') {
      if (!saveEdit(pending.link, data, `Saved ${data.title}`)) return
    } else {
      add(data)
      toast({ message: `Added ${data.title}` })
    }
    setPending(null)
  }

  const importLinks = (parsed: ParsedLink[]) => {
    const now = new Date().toISOString()
    const rows: LinkItem[] = parsed.map((p) => ({
      ...p,
      id: newId(),
      createdAt: now,
      updatedAt: now,
      tags: [],
      notes: '',
      favourite: false,
      visited: false,
    }))
    const ids = new Set(rows.map((r) => r.id))
    setRows((prev) => [...prev, ...rows])
    setPending(null)
    toast({
      message: `Added ${rows.length} link${rows.length === 1 ? '' : 's'}`,
      action: {
        label: 'Undo',
        // Links edited since the import keep their edits and stay.
        onClick: () => {
          let kept = 0
          setRows((prev) =>
            prev.filter((r) => {
              if (!ids.has(r.id)) return true
              if (r.updatedAt === now) return false
              kept += 1
              return true
            })
          )
          if (kept > 0)
            toast({
              message: `Kept ${kept} link${kept === 1 ? '' : 's'} that changed after you added them`,
            })
        },
      },
    })
  }

  const confirmDelete = () => {
    if (!deleting) return
    const undo = remove(deleting.id)
    toast({ message: `Deleted ${deleting.title}`, action: { label: 'Undo', onClick: undo } })
    setDeleting(null)
  }

  const filtered = query.trim() !== '' || collection !== 'all' || favouritesOnly

  return (
    <div className="mx-auto max-w-[960px]">
      <PageHeader
        icon={Library}
        title="Library"
        description="Your own index of sites and tools. Saved in this browser; LifeOS never visits them for you."
        action={{
          label: 'Add link',
          onClick: () => setPending({ kind: 'new' }),
          icon: <Plus size={16} aria-hidden="true" />,
        }}
      />

      {error && (
        <div
          role="alert"
          className="mb-4 rounded-lg border border-bad/30 bg-bad/10 px-3 py-2 text-sm text-bad"
        >
          {error}
        </div>
      )}

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <label className="relative min-w-[200px] flex-1">
          <span className="sr-only">Search the library</span>
          <Search
            size={15}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles, descriptions, tags"
            className="h-10 w-full rounded-lg border border-line bg-card pl-9 pr-3 text-sm text-ink placeholder:text-muted focus:border-accent"
          />
        </label>
        <div className="w-48">
          <Select
            aria-label="Collection"
            value={collection}
            onChange={(e) => setCollection(e.target.value)}
            options={[
              { value: 'all', label: 'All collections' },
              ...collections.map((c) => ({ value: c, label: c })),
            ]}
          />
        </div>
        <button
          type="button"
          aria-pressed={favouritesOnly}
          onClick={() => setFavouritesOnly((v) => !v)}
          className={`flex h-10 items-center gap-1.5 rounded-lg border px-3 text-sm transition-colors ${
            favouritesOnly
              ? 'border-accent bg-mist/60 text-ink'
              : 'border-line bg-card text-sec hover:bg-hover'
          }`}
        >
          <Star size={15} aria-hidden="true" className={favouritesOnly ? 'fill-current' : ''} />
          Favourites
        </button>
        <Button variant="secondary" onClick={() => setPending({ kind: 'paste' })}>
          <ClipboardPaste size={16} aria-hidden="true" />
          Paste a list
        </Button>
      </div>

      <p className="mb-3 text-xs text-muted" aria-live="polite">
        {filtered ? `${shown.length} of ${links.length} links` : `${links.length} links`}
      </p>

      {links.length === 0 ? (
        <div className="rounded-panel border border-dashed border-line px-6 py-10">
          <Library size={28} className="mb-3 text-muted" aria-hidden="true" />
          <h2 className="text-base font-medium text-ink">Your library is empty</h2>
          <p className="mt-1 max-w-prose text-sm text-sec">
            Add a site you want to keep, or paste a whole list of links from a wiki or your notes.
          </p>
          <div className="mt-4 flex gap-2">
            <Button onClick={() => setPending({ kind: 'new' })}>Add link</Button>
            <Button variant="secondary" onClick={() => setPending({ kind: 'paste' })}>
              Paste a list
            </Button>
          </div>
        </div>
      ) : shown.length === 0 ? (
        <p className="rounded-panel border border-dashed border-line px-6 py-8 text-sm text-sec">
          No links match. Try another word or clear the filters.
        </p>
      ) : (
        <div className="space-y-6">
          {groups.map(([name, list]) => (
            <section key={name || '-'} aria-label={name || 'No collection'}>
              <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink">
                {name || 'No collection'}
                <span className="text-xs font-normal tabular-nums text-muted">{list.length}</span>
              </h2>
              <ul className="divide-y divide-line rounded-panel border border-line bg-card">
                {list.map((l) => (
                  <li key={l.id} className="flex items-start gap-3 px-4 py-3">
                    <button
                      type="button"
                      onClick={() => update(l.id, { favourite: !l.favourite })}
                      aria-pressed={l.favourite}
                      aria-label={`Favourite ${l.title}`}
                      className={`mt-0.5 rounded p-1 hover:bg-hover ${l.favourite ? 'text-ochre' : 'text-muted'}`}
                    >
                      <Star
                        size={15}
                        aria-hidden="true"
                        className={l.favourite ? 'fill-current' : ''}
                      />
                    </button>
                    <div className="min-w-0 flex-1">
                      <a
                        href={l.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => !l.visited && update(l.id, { visited: true })}
                        onAuxClick={(e) =>
                          e.button === 1 && !l.visited && update(l.id, { visited: true })
                        }
                        className="group inline-flex max-w-full items-center gap-1.5 text-[15px] font-medium text-ink hover:text-accent"
                      >
                        <span className="truncate">{l.title}</span>
                        <ExternalLink
                          size={13}
                          aria-hidden="true"
                          className="shrink-0 text-muted group-hover:text-accent"
                        />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                      {l.description && <p className="mt-0.5 text-sm text-sec">{l.description}</p>}
                      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                        <span>{siteName(l.url)}</span>
                        {l.visited && (
                          <span className="inline-flex items-center gap-0.5">
                            <Check size={12} aria-hidden="true" />
                            Visited
                          </span>
                        )}
                        {l.tags.map((t) => (
                          <span key={t} className="rounded bg-hover px-1.5 py-0.5 text-sec">
                            {t}
                          </span>
                        ))}
                      </p>
                    </div>
                    <div className="flex shrink-0 gap-0.5">
                      <button
                        type="button"
                        onClick={() => setPending({ kind: 'edit', link: l })}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Edit ${l.title}`}
                      >
                        <Pencil size={15} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(l)}
                        className="rounded p-1.5 text-muted hover:bg-hover hover:text-ink"
                        aria-label={`Delete ${l.title}`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      <Modal
        isOpen={pending?.kind === 'new' || pending?.kind === 'edit'}
        onClose={() => setPending(null)}
        title={pending?.kind === 'edit' ? 'Edit link' : 'Add link'}
      >
        {(pending?.kind === 'new' || pending?.kind === 'edit') && (
          <>
            {pending.kind === 'edit' && !links.some((l) => l.id === pending.link.id) && (
              <DeletedNotice />
            )}
            <LinkForm
              key={pending.kind === 'edit' ? pending.link.id : 'new'}
              initial={pending.kind === 'edit' ? pending.link : undefined}
              collections={collections}
              onSubmit={save}
              onCancel={() => setPending(null)}
            />
          </>
        )}
      </Modal>

      <Modal
        isOpen={pending?.kind === 'paste'}
        onClose={() => setPending(null)}
        title="Paste a list"
        maxWidth="max-w-xl"
      >
        {pending?.kind === 'paste' && (
          <PasteListDialog
            existingUrls={links.map((l) => l.url)}
            collections={collections}
            onImport={importLinks}
            onCancel={() => setPending(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleting !== null}
        title="Delete this link?"
        message={deleting ? `${deleting.title} will be removed from your library.` : ''}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={confirmDelete}
        onCancel={() => setDeleting(null)}
      />
    </div>
  )
}
