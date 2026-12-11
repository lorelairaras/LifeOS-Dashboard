import { useEffect, useRef, useState } from 'react'
import Modal from '@/components/Modal'
import Button from '@/components/Button'
import { useToast } from '@/hooks/useToast'
import { useTasks } from '@/features/tasks/hooks/useTasks'
import { usePages } from '@/features/pages/pagesContext'

type Kind = 'task' | 'note' | 'idea'

const KINDS: { id: Kind; label: string; where: string }[] = [
  { id: 'task', label: 'Task', where: 'Saved to Tasks as To do' },
  { id: 'note', label: 'Note', where: 'Saved as a page in Inbox' },
  { id: 'idea', label: 'Idea', where: 'Saved as a page in Inbox, tagged idea' },
]

export const INBOX_TITLE = 'Inbox'

/**
 * LIFE-INBOX-001: write something down in two keystrokes, sort it later.
 * Tasks go straight to Tasks; notes and ideas become pages under one top-level "Inbox" page.
 */
export default function QuickCaptureDialog({
  isOpen,
  onClose,
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const [text, setText] = useState('')
  const [kind, setKind] = useState<Kind>('task')
  const field = useRef<HTMLTextAreaElement>(null)
  const { addTask, undoAddTask } = useTasks()
  const { pages, createPage, updatePage, deletePage, restorePages } = usePages()
  const toast = useToast()

  useEffect(() => {
    if (isOpen) setTimeout(() => field.current?.focus(), 0)
  }, [isOpen])

  const close = () => {
    setText('')
    onClose()
  }

  const save = () => {
    const [first, ...rest] = text.trim().split('\n')
    const title = first.trim()
    if (!title) return
    const body = rest.join('\n').trim()

    if (kind === 'task') {
      const created = addTask({
        title,
        status: 'todo',
        priority: 'medium',
        category: 'general',
        notes: body || undefined,
      })
      close()
      toast({
        message: 'Captured as a task',
        action: {
          label: 'Undo',
          onClick: () => {
            if (!undoAddTask(created))
              toast({ message: `Kept "${created.title}" because it changed after you added it` })
          },
        },
      })
      return
    }

    const existing = pages.find((p) => p.parentId === null && p.title === INBOX_TITLE)
    const inbox = existing ?? createPage({ title: INBOX_TITLE, icon: 'inbox' })
    const page = createPage({ parentId: inbox.id, title, tags: kind === 'idea' ? ['idea'] : [] })
    if (body) void updatePage(page.id, { content: null, contentMd: body })
    // Anything saved later than this was the user's own edit, which Undo must not throw away.
    const savedBy = Date.now() + 1500
    close()
    toast({
      message: kind === 'idea' ? 'Captured as an idea in Inbox' : 'Captured as a note in Inbox',
      // Undo removes only the captured page; an Inbox page it created stays (empty, reused next
      // time), so pages added to Inbox since are never removed with it.
      action: {
        label: 'Undo',
        onClick: async () => {
          const removed = await deletePage(page.id)
          const changed =
            removed.length > 1 || removed.some((p) => Date.parse(p.updatedAt) > savedBy)
          if (changed) {
            restorePages(removed)
            toast({ message: `Kept "${title}" because it changed after you added it` })
          }
        },
      },
    })
  }

  const current = KINDS.find((k) => k.id === kind) ?? KINDS[0]

  return (
    <Modal isOpen={isOpen} onClose={close} title="Quick capture" maxWidth="max-w-lg">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <label htmlFor="capture-text" className="sr-only">
          What do you want to remember?
        </label>
        <textarea
          id="capture-text"
          ref={field}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter that confirms an IME candidate (Japanese, Chinese, Korean input) must not save.
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              save()
            }
          }}
          rows={3}
          placeholder="A task, a note or an idea…"
          className="w-full resize-none rounded border border-line bg-card px-3 py-2 text-[15px] text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <p className="mt-1 text-xs text-muted">
          Enter saves. Shift+Enter adds a line; the first line is the title.
        </p>

        <fieldset className="mt-4">
          <legend className="sr-only">Save as</legend>
          <div className="flex flex-wrap gap-2">
            {KINDS.map((k) => (
              <label
                key={k.id}
                className={`cursor-pointer rounded-full border px-3 py-1 text-sm transition-colors focus-within:outline focus-within:outline-2 focus-within:outline-sage ${
                  kind === k.id
                    ? 'border-sage bg-mist text-ink'
                    : 'border-line text-sec hover:bg-hover'
                }`}
              >
                <input
                  type="radio"
                  name="capture-kind"
                  value={k.id}
                  checked={kind === k.id}
                  onChange={() => setKind(k.id)}
                  className="sr-only"
                />
                {k.label}
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-sec">{current.where}.</p>
        </fieldset>

        <div className="mt-6 flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" disabled={!text.trim()}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  )
}
