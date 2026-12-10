type AccentKey = 'pink' | 'bloom' | 'oracle' | 'gold' | 'success' | 'danger'

// Legacy accent names map onto the workspace palette (spec section 3).
const accentText: Record<AccentKey, string> = {
  pink: 'text-accent',
  bloom: 'text-rose',
  oracle: 'text-dusk',
  gold: 'text-ochre',
  success: 'text-ok',
  danger: 'text-bad',
}

interface StatCardProps {
  label: string
  value: string | number
  icon: React.ElementType
  colour?: string // legacy prop — kept for backward compat
  accent?: AccentKey
  onClick?: () => void
}

/** One property cell: small label + icon, large value. Meant to sit in a StatStrip or grid. */
export default function StatCard({ label, value, icon: Icon, colour, accent, onClick }: StatCardProps) {
  const iconClass = accent ? accentText[accent] : (colour ?? 'text-muted')
  const body = (
    <>
      <span className="flex items-center gap-1.5 text-[13px] text-sec">
        <Icon size={14} strokeWidth={1.75} aria-hidden="true" className={iconClass} />
        {label}
      </span>
      <span className="mt-1 block text-2xl font-semibold tabular-nums leading-tight text-ink">{value}</span>
    </>
  )
  return (
    <article data-testid="stat-card" aria-label={`${label}: ${value}`} className="min-w-0 bg-card">
      {onClick ? (
        <button
          type="button"
          onClick={onClick}
          className="block h-full w-full px-4 py-3 text-left transition-colors hover:bg-hover"
        >
          {body}
        </button>
      ) : (
        <div className="px-4 py-3">{body}</div>
      )}
    </article>
  )
}
