import { ArrowLeftRight } from 'lucide-react'
import { useId, useState } from 'react'

interface BeforeAfterProps {
  before: React.ReactNode
  after: React.ReactNode
  beforeLabel: string
  afterLabel: string
  /** Names the slider for screen readers, e.g. "Compare scattered apps with LifeOS". */
  label: string
  /** Starting split, 0–100 (percent of the width that shows `before`). */
  initial?: number
}

/**
 * Before/after comparison: drag the handle (or use the arrow keys) to wipe between two views.
 * A native range input drives it, so mouse, touch and keyboard all work and screen readers
 * announce the position. Both views stay in the page for assistive tech.
 */
export default function BeforeAfter({
  before,
  after,
  beforeLabel,
  afterLabel,
  label,
  initial = 50,
}: BeforeAfterProps) {
  const [pos, setPos] = useState(initial)
  const id = useId()

  return (
    <figure className="select-none">
      {/* Inline style: the split position is live data, which Tailwind cannot generate at build time. */}
      <div className="relative" style={{ '--pos': `${pos}%` } as React.CSSProperties}>
        <div>{after}</div>
        <div className="absolute inset-0 [clip-path:inset(0_calc(100%-var(--pos))_0_0)]">
          {before}
        </div>

        <span className="pointer-events-none absolute left-3 top-3 rounded bg-ink/80 px-2 py-0.5 text-xs font-medium text-paper">
          {beforeLabel}
        </span>
        <span className="pointer-events-none absolute right-3 top-3 rounded bg-sage px-2 py-0.5 text-xs font-medium text-paper">
          {afterLabel}
        </span>

        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label={label}
          aria-valuetext={`${pos}% ${beforeLabel.toLowerCase()}, ${100 - pos}% ${afterLabel.toLowerCase()}`}
          className="peer absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[var(--pos)] w-0.5 -translate-x-1/2 bg-paper shadow-[0_0_0_1px_rgb(var(--c-ink)/0.15)] peer-focus-visible:[&>span]:ring-2 peer-focus-visible:[&>span]:ring-sage"
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-line bg-paper text-sm text-ink shadow-md">
            <ArrowLeftRight size={16} strokeWidth={1.75} />
          </span>
        </div>
      </div>
      <figcaption className="sr-only">
        {beforeLabel} on the left, {afterLabel} on the right.
      </figcaption>
    </figure>
  )
}
