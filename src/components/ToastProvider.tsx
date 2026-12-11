import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'
import { ToastContext, type ToastInput } from '@/lib/toastContext'

interface Toast extends ToastInput {
  id: number
}

const MAX_TOASTS = 3

/** True when keys are going into a text field or the page editor (Ctrl+Z belongs to them there). */
function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null
  if (!el) return false
  if (el.isContentEditable || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT') return true
  // Checkboxes, radios, ranges and buttons have no text to undo, so Ctrl+Z stays ours there.
  return (
    el.tagName === 'INPUT' &&
    !/^(checkbox|radio|range|button|submit|reset|color|file)$/.test((el as HTMLInputElement).type)
  )
}

export default function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback(
    (id: number) => setToasts((prev) => prev.filter((t) => t.id !== id)),
    []
  )
  const show = useCallback((toast: ToastInput) => {
    const id = nextId.current++
    setToasts((prev) => [...prev, { ...toast, id }].slice(-MAX_TOASTS))
  }, [])

  // Ctrl+Z / Cmd+Z runs the newest Undo while its toast is showing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        !(e.ctrlKey || e.metaKey) ||
        e.shiftKey ||
        e.key.toLowerCase() !== 'z' ||
        isTyping(e.target)
      )
        return
      // Not behind an open dialog: the user could not see what comes back.
      if (document.querySelector('[aria-modal="true"]')) return
      const latest = [...toasts].reverse().find((t) => t.action?.label === 'Undo')
      if (!latest?.action) return
      e.preventDefault()
      latest.action.onClick()
      dismiss(latest.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toasts, dismiss])

  return (
    <ToastContext.Provider value={show}>
      {children}
      {/* Over a full-screen panel on phones, only the newest message shows, on one line, so it
          stays within the panel header. */}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 [html[data-panel-modal]_&]:bottom-auto [html[data-panel-modal]_&]:top-2 [html[data-panel-modal]_&]:items-start [html[data-panel-modal]_&]:pl-2 [html[data-panel-modal]_&]:pr-14 [html[data-panel-modal]_&>*:not(:last-child)]:hidden"
      >
        {toasts.map((t) => (
          <ToastItem key={t.id} toast={t} dismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  )
}

function ToastItem({ toast, dismiss }: { toast: Toast; dismiss: (id: number) => void }) {
  const [paused, setPaused] = useState(false)
  const onDismiss = () => dismiss(toast.id)
  // Hides after its duration; hovering or focusing it pauses the countdown.
  useEffect(() => {
    if (paused) return
    const timer = window.setTimeout(() => dismiss(toast.id), toast.duration ?? 6000)
    return () => window.clearTimeout(timer)
  }, [paused, toast.id, toast.duration, dismiss])

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-panel bg-ink px-4 py-2.5 text-sm text-paper shadow-lg"
    >
      <span className="min-w-0 flex-1 [html[data-panel-modal]_&]:truncate" title={toast.message}>
        {toast.message}
      </span>
      {toast.action && (
        <button
          type="button"
          onClick={() => {
            toast.action?.onClick()
            onDismiss()
          }}
          className="shrink-0 rounded px-2 py-1 font-semibold text-mist underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-mist"
        >
          {toast.action.label}
        </button>
      )}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={onDismiss}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded text-paper/70 hover:text-paper focus-visible:outline focus-visible:outline-2 focus-visible:outline-mist"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  )
}
