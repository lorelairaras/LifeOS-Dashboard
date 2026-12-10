import Modal from '@/components/Modal'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const mod = isMac ? '⌘' : 'Ctrl'

const SHORTCUTS: { keys: string[]; does: string }[] = [
  { keys: [mod, 'K'], does: 'Search pages and modules, or run an action such as New page or New task' },
  { keys: [mod, '/'], does: 'Show these shortcuts' },
  { keys: [isMac ? '⌥' : 'Alt', 'C'], does: 'Quick capture: write down a task, note or idea' },
  { keys: [mod, 'Z'], does: 'Undo the last delete, move or tick while its message is showing' },
  { keys: ['Esc'], does: 'Close a dialog, menu or search' },
  { keys: ['↑', '↓', 'Enter'], does: 'Move through search results and open one' },
  { keys: ['/'], does: 'In a page: open the block menu (headings, lists, to-dos…)' },
  { keys: ['Enter'], does: 'On Today: add the task you typed' },
]

/** Every keyboard shortcut in one place. All use a modifier key or work inside a field, so none clash with screen readers. */
export default function ShortcutsDialog({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Keyboard shortcuts" maxWidth="max-w-lg">
      <dl className="divide-y divide-line">
        {SHORTCUTS.map((s) => (
          <div key={s.does} className="flex items-start justify-between gap-4 py-2.5">
            <dt className="flex shrink-0 gap-1">
              {s.keys.map((k) => (
                <kbd
                  key={k}
                  className="min-w-[1.75rem] rounded border border-line bg-sidebar px-1.5 py-0.5 text-center font-mono text-xs text-ink"
                >
                  {k}
                </kbd>
              ))}
            </dt>
            <dd className="text-right text-sm text-sec">{s.does}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs text-muted">Boards: drag a card to another column, or open the card and change its status.</p>
    </Modal>
  )
}
