import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FolderOpen, FileText } from 'lucide-react'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import { useToast } from '@/hooks/useToast'
import { usePages } from '@/features/pages/pagesContext'
import { IMPORT_TAG, MAX_FILE_BYTES, planImport, type ImportPlan, type SourceEntry } from '@/features/pages/markdownImport'
import { descendantIds, nextPosition } from '@/features/pages/pageTree'

// Browsers hold about 5 million characters for the whole site; leave room for everything else.
const STORAGE_BUDGET = 4_500_000

function storageUsed(): number {
  let used = 0
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) ?? ''
      used += k.length + (localStorage.getItem(k)?.length ?? 0)
    }
  } catch {
    // Storage unreadable: the save itself will report a failure.
  }
  return used
}

async function readEntries(files: FileList): Promise<SourceEntry[]> {
  return Promise.all(
    Array.from(files).map(async (f) => {
      // webkitRelativePath includes the chosen folder's name; it is empty when files are picked directly.
      const path = f.webkitRelativePath || f.name
      const readable = /\.md$/i.test(f.name) && f.size <= MAX_FILE_BYTES && !path.split('/').some((s) => s.startsWith('.'))
      return { path, size: f.size, text: readable ? await f.text() : undefined }
    })
  )
}

/** LIFE-IMPORT-001: choose a folder of Markdown files, preview, then import as pages. All on this device. */
export default function ImportFolderDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const { pages, importPages, deletePage, restorePages } = usePages()
  const toast = useToast()
  const navigate = useNavigate()
  const folderInput = useRef<HTMLInputElement>(null)
  const [plan, setPlan] = useState<ImportPlan | null>(null)
  const [reading, setReading] = useState(false)
  const [replace, setReplace] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // React's types do not know the folder-picker attributes, so they are set on the element.
  useEffect(() => {
    folderInput.current?.setAttribute('webkitdirectory', '')
    folderInput.current?.setAttribute('directory', '')
  }, [isOpen])

  const reset = () => {
    setPlan(null)
    setReplace(false)
    setError(null)
  }
  const close = () => {
    reset()
    onClose()
  }

  const onPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return
    reset()
    setReading(true)
    try {
      const entries = await readEntries(files)
      setPlan(
        planImport(entries, {
          now: new Date().toISOString(),
          newId: () => crypto.randomUUID(),
          pageHref: (id) => `${import.meta.env.BASE_URL}dashboard/pages/${id}`,
          rootPosition: nextPosition(pages, null),
        })
      )
    } catch {
      setError('These files could not be read. Try choosing the folder again.')
    } finally {
      setReading(false)
      e.target.value = ''
    }
  }

  const earlier = plan ? pages.find((p) => p.parentId === null && p.title === plan.rootTitle && p.tags.includes(IMPORT_TAG)) : undefined
  const earlierIds = earlier ? new Set([earlier.id, ...descendantIds(pages, earlier.id)]) : new Set<string>()
  const earlierCount = earlierIds.size
  const newChars = plan ? JSON.stringify(plan.pages).length : 0
  const tooBig = plan !== null && storageUsed() + newChars > STORAGE_BUDGET + (replace ? JSON.stringify(pages.filter((p) => earlierIds.has(p.id))).length : 0)
  const blocking = plan ? [...plan.blocking, ...(tooBig ? ['This browser does not have room for these pages. Download a backup from Settings and remove pages you no longer need, then try again.'] : [])] : []

  const runImport = () => {
    if (!plan || blocking.length) return
    const result = importPages(plan.pages, replace && earlier ? earlier.id : undefined)
    if (!result.ok) {
      setError('This browser has no room to save these pages. Nothing was changed.')
      return
    }
    const { rootId } = plan
    close()
    navigate(`/dashboard/pages/${rootId}`)
    toast({
      message: `Imported ${plan.pages.length} pages`,
      action: {
        label: 'Undo',
        onClick: () => {
          void deletePage(rootId)
          if (result.removed.length) restorePages(result.removed)
          navigate('/dashboard/pages')
        },
      },
    })
  }

  return (
    <Modal isOpen={isOpen} onClose={close} title="Import a Markdown folder" maxWidth="max-w-xl">
      <p className="text-sm leading-relaxed text-sec">
        Choose a folder of <code className="rounded bg-hover px-1 text-[13px]">.md</code> files, such as an Obsidian vault. Folders become pages,
        files become pages inside them, and links between files keep working. Files are read on this device and are never uploaded.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={() => folderInput.current?.click()} disabled={reading}>
          <FolderOpen size={15} aria-hidden="true" />
          Choose folder
        </Button>
        <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded px-3 text-sm text-sec hover:bg-hover hover:text-ink focus-within:outline focus-within:outline-2 focus-within:outline-sage">
          <FileText size={15} aria-hidden="true" />
          Or choose files
          <input type="file" multiple accept=".md,text/markdown" onChange={onPick} className="sr-only" />
        </label>
        <input ref={folderInput} type="file" multiple onChange={onPick} className="hidden" data-testid="import-folder-input" aria-hidden="true" tabIndex={-1} />
      </div>

      {reading && <p className="mt-4 text-sm text-muted" role="status">Reading files…</p>}
      {error && <p className="mt-4 text-sm text-bad" role="alert">{error}</p>}

      {plan && (
        <section aria-label="Import preview" className="mt-5 rounded-panel border border-line bg-sidebar/60 p-4">
          <h3 className="text-sm font-medium text-ink">“{plan.rootTitle}”</h3>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
            <dt className="text-sec">Pages to create</dt>
            <dd className="text-right tabular-nums text-ink">{plan.pages.length}</dd>
            <dt className="text-sec">From files / folders</dt>
            <dd className="text-right tabular-nums text-ink">
              {plan.files} / {plan.folders}
            </dd>
            <dt className="text-sec">Links kept</dt>
            <dd className="text-right tabular-nums text-ink">
              {plan.links.resolved} of {plan.links.total}
            </dd>
            <dt className="text-sec">Size</dt>
            <dd className="text-right tabular-nums text-ink">{Math.max(1, Math.round(plan.bytes / 1024))} KB</dd>
          </dl>
          {plan.links.unresolved > 0 && (
            <p className="mt-3 text-xs text-muted">
              {plan.links.unresolved} links point to files that are not in this folder. They stay as written.
            </p>
          )}
          {plan.skipped.length > 0 && (
            <details className="mt-3 text-xs text-sec">
              <summary className="cursor-pointer">{plan.skipped.length} files skipped</summary>
              <ul className="mt-1.5 max-h-32 space-y-0.5 overflow-y-auto">
                {plan.skipped.map((s) => (
                  <li key={s.path}>
                    {s.path}: {s.reason}
                  </li>
                ))}
              </ul>
            </details>
          )}
          {earlier && (
            <label className="mt-3 flex items-start gap-2 text-sm text-ink">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} className="mt-0.5 accent-sage" />
              <span>
                Replace the earlier import of “{plan.rootTitle}” ({earlierCount} pages). Edits made since then are lost; Undo brings them back.
              </span>
            </label>
          )}
          {blocking.length > 0 && (
            <ul role="alert" className="mt-3 space-y-1 text-sm text-bad">
              {blocking.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button onClick={runImport} disabled={!plan || blocking.length > 0}>
          {plan ? `Import ${plan.pages.length} pages` : 'Import'}
        </Button>
      </div>
    </Modal>
  )
}

