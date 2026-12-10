/** Whole days from `from` to `to` (both YYYY-MM-DD), counted on the calendar, not the clock. */
export function daysBetween(from: string, to: string): number {
  const [a, b] = [from, to].map((d) => {
    const [y, m, day] = d.slice(0, 10).split('-').map(Number)
    return Date.UTC(y, m - 1, day)
  })
  return Math.round((b - a) / 86_400_000)
}

/** "today", "yesterday", "3 days ago", "5 weeks ago", "4 months ago". */
export function agoText(days: number): string {
  if (days <= 0) return 'today'
  if (days === 1) return 'yesterday'
  if (days < 14) return `${days} days ago`
  if (days < 60) return `${Math.floor(days / 7)} weeks ago`
  return `${Math.floor(days / 30)} months ago`
}

/**
 * "3 Nov" for a date or ISO timestamp. A plain date is shown as written; a timestamp (stored in
 * UTC) is shown on the reader's local calendar day.
 */
export function shortDate(iso: string): string {
  if (iso.length > 10) {
    const t = new Date(iso)
    if (!Number.isNaN(t.getTime()))
      return t.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  }
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    timeZone: 'UTC',
  })
}
