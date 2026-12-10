import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'

interface SidePanelProps {
  open: boolean
  title: string
  onClose: () => void
  /** Changes when the panel switches to another record, so focus moves to the new heading. */
  recordKey?: string
  children: React.ReactNode
}

/**
 * A panel on the right that shows one record beside the page (LIFE-PANEL-001).
 * Wide screens: 440 px, no overlay and no focus trap, so the page stays usable.
 * Below 768 px it fills the screen. Escape inside the panel and the Close button close it.
 */
export default function SidePanel({ open, title, onClose, recordKey, children }: SidePanelProps) {
  const headingId = useId()
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Capture what had focus at the moment the panel opens, during render: children may move
  // focus during commit, before any effect runs.
  const openerRef = useRef<HTMLElement | null>(null)
  const wasOpen = useRef(false)
  if (open !== wasOpen.current) {
    wasOpen.current = open
    if (open && document.activeElement instanceof HTMLElement) {
      openerRef.current = document.activeElement
    }
  }

  useEffect(() => {
    if (open) headingRef.current?.focus()
  }, [open, recordKey])

  useEffect(() => {
    if (!open) return
    return () => {
      if (openerRef.current?.isConnected) openerRef.current.focus()
    }
  }, [open])

  if (!open) return null

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby={headingId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.stopPropagation()
          onClose()
        }
      }}
      className="fixed inset-0 z-[45] flex flex-col bg-card md:inset-y-0 md:left-auto md:right-0 md:w-[440px] md:border-l md:border-line md:shadow-xl"
    >
      <div className="flex items-center gap-2 border-b border-line px-4 py-3">
        <h2
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
          className="min-w-0 flex-1 truncate text-base font-semibold text-ink outline-none"
        >
          {title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close panel"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sec hover:bg-hover hover:text-ink"
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">{children}</div>
    </div>
  )
}
