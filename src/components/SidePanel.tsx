import { useEffect, useId, useRef, useState } from 'react'
import { X } from 'lucide-react'

interface SidePanelProps {
  open: boolean
  title: string
  onClose: () => void
  /** Changes when the panel switches to another record, so focus moves to the new heading. */
  recordKey?: string
  children: React.ReactNode
}

const WIDE = '(min-width: 1024px)'
const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia(WIDE).matches)
  useEffect(() => {
    const mq = window.matchMedia(WIDE)
    const on = () => setWide(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return wide
}

/**
 * Shows one record beside the page (LIFE-PANEL-001).
 * From 1024 px: a 440 px column on the right. It is not modal; the dashboard's main area makes
 * room for it (`html[data-panel-open]`), so nothing on the page is hidden behind it.
 * Below 1024 px: full screen and modal, with focus kept inside (WCAG 2.4.3, 2.4.11).
 * Escape inside it and the Close button close it.
 */
export default function SidePanel({ open, title, onClose, recordKey, children }: SidePanelProps) {
  const headingId = useId()
  const panelRef = useRef<HTMLDivElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const wide = useWide()

  // What to return focus to on close, captured during render: children may move focus during
  // commit. Re-captured when the record switches from outside the panel (clicking another row).
  const openerRef = useRef<HTMLElement | null>(null)
  const seen = useRef<{ open: boolean; key?: string }>({ open: false })
  if (open !== seen.current.open || (open && recordKey !== seen.current.key)) {
    const active = document.activeElement
    if (open && active instanceof HTMLElement && !panelRef.current?.contains(active)) {
      openerRef.current = active
    }
    seen.current = { open, key: recordKey }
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

  // Wide screens: tell the layout to make room.
  useEffect(() => {
    if (!open || !wide) return
    document.documentElement.setAttribute('data-panel-open', '')
    return () => document.documentElement.removeAttribute('data-panel-open')
  }, [open, wide])

  // On phones the panel fills the screen; messages move over the title in its header, so
  // they never cover the form or the Close button (LIFE-STATES-001).
  useEffect(() => {
    if (!open || wide) return
    document.documentElement.setAttribute('data-panel-modal', '')
    return () => document.documentElement.removeAttribute('data-panel-modal')
  }, [open, wide])

  if (!open) return null

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onClose()
      return
    }
    // Narrow screens: the panel covers the page, so Tab cycles inside it.
    if (e.key !== 'Tab' || wide || !panelRef.current) return
    const items = Array.from(panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    const active = document.activeElement
    if (e.shiftKey && (active === first || active === headingRef.current)) {
      e.preventDefault()
      last.focus()
    } else if (!e.shiftKey && active === last) {
      e.preventDefault()
      first.focus()
    }
  }

  return (
    <div
      ref={panelRef}
      role="dialog"
      aria-modal={wide ? 'false' : 'true'}
      aria-labelledby={headingId}
      onKeyDown={onKeyDown}
      className="fixed inset-0 z-[45] flex flex-col bg-card lg:inset-y-0 lg:left-auto lg:right-0 lg:w-[440px] lg:border-l lg:border-line lg:shadow-xl"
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
