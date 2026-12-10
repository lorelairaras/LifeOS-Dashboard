import { Star } from 'lucide-react'

interface RatingInputProps {
  /** 1–5, or null for no rating. */
  value: number | null
  onChange: (value: number | null) => void
  /** Group label, read by screen readers and shown as a legend. */
  label?: string
  name: string
}

/** Five stars as a radio group (arrow keys move, like any radio group) plus "No rating". */
export default function RatingInput({ value, onChange, label = 'Rating', name }: RatingInputProps) {
  return (
    <fieldset>
      <legend className="mb-1 block text-sm font-medium text-text-primary">{label}</legend>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded p-0.5 focus-within:outline focus-within:outline-2 focus-within:outline-sage">
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
              aria-label={`${n} of 5`}
            />
            <Star
              size={22}
              strokeWidth={1.75}
              aria-hidden="true"
              className={value !== null && n <= value ? 'fill-amber-400 text-amber-500' : 'text-muted'}
            />
          </label>
        ))}
        <label className="ml-2 cursor-pointer rounded px-1.5 py-0.5 text-xs text-sec hover:bg-hover focus-within:outline focus-within:outline-2 focus-within:outline-sage">
          <input type="radio" name={name} value="" checked={value === null} onChange={() => onChange(null)} className="sr-only" />
          No rating
        </label>
      </div>
    </fieldset>
  )
}

/** Read-only stars, e.g. in a list row. */
export function RatingStars({ value }: { value: number | null }) {
  if (value === null) return <span className="text-xs text-muted">Not rated</span>
  return (
    <span className="inline-flex items-center gap-px" role="img" aria-label={`Rated ${value} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={13} strokeWidth={1.75} aria-hidden="true" className={n <= value ? 'fill-amber-400 text-amber-500' : 'text-line'} />
      ))}
    </span>
  )
}
