import { useEffect, useId, useRef, useState } from 'react'
import { SmilePlus } from 'lucide-react'

const PAGE_ICONS = ['📄', '📝', '💼', '🎯', '📚', '💡', '🧠', '🗓️', '✅', '🚀', '🌿', '🏠', '💰', '🎨', '🔧', '❤️']

interface IconPickerProps {
  icon: string | null
  onChange: (icon: string | null) => void
}

/** Page icon button with a small emoji popover. Escape or a click outside closes it and returns focus. */
export default function IconPicker({ icon, onChange }: IconPickerProps) {
  const [open, setOpen] = useState(false)
  const popId = useId()
  const wrapRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const close = (refocus: boolean) => {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  useEffect(() => {
    if (!open) return
    wrapRef.current?.querySelector<HTMLButtonElement>('[data-icon-option]')?.focus()
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const choose = (next: string | null) => {
    onChange(next)
    close(true)
  }

  return (
    <div
      ref={wrapRef}
      className="relative"
      onKeyDown={(e) => {
        if (open && e.key === 'Escape') {
          e.stopPropagation()
          close(true)
        }
      }}
    >
      {icon ? (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Change page icon"
          aria-expanded={open}
          aria-controls={open ? popId : undefined}
          className="-ml-1 mb-2 rounded p-1 text-5xl leading-none hover:bg-hover"
        >
          {icon}
        </button>
      ) : (
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={open ? popId : undefined}
          className="mb-2 inline-flex items-center gap-1.5 rounded px-1.5 py-1 text-sm text-muted hover:bg-hover hover:text-ink"
        >
          <SmilePlus size={15} aria-hidden="true" />
          Add icon
        </button>
      )}
      {open && (
        <div
          id={popId}
          role="group"
          aria-label="Choose an icon"
          className="absolute left-0 top-full z-20 mt-1 grid w-64 grid-cols-8 gap-0.5 rounded-panel border border-line bg-card p-2 shadow-lg"
        >
          {PAGE_ICONS.map((option) => (
            <button
              key={option}
              type="button"
              data-icon-option
              aria-label={`Use ${option} as icon`}
              aria-pressed={option === icon}
              onClick={() => choose(option)}
              className="flex h-7 w-7 items-center justify-center rounded text-lg hover:bg-hover"
            >
              {option}
            </button>
          ))}
          {icon && (
            <button
              type="button"
              onClick={() => choose(null)}
              className="col-span-8 mt-1 rounded px-2 py-1 text-left text-xs text-sec hover:bg-hover"
            >
              Remove icon
            </button>
          )}
        </div>
      )}
    </div>
  )
}
