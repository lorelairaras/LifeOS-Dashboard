import { agoText, daysBetween, shortDate } from '@/utils/relativeDays'
import type { ShelfConfig, ShelfItem } from './shelfTypes'

// "Next up" for a shelf, worked out on this device from the owner's own list.
// Rules in order; an item appears once; five at most.

export type ShelfRule = 'continue' | 'want' | 'genre' | 'revisit'

export interface ShelfSuggestion {
  item: ShelfItem
  rule: ShelfRule
  reason: string
}

export const MAX_SHELF_SUGGESTIONS = 5
const MAX_CONTINUE = 2
const MAX_WANT = 2
const REVISIT_DAYS = 60

export function unitOf(config: ShelfConfig, item: ShelfItem): string | undefined {
  return config.kinds.find((k) => k.id === item.kind)?.unit
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

/** Suggestions for `today` (local YYYY-MM-DD). */
export function suggestFromShelf(
  config: ShelfConfig,
  items: ShelfItem[],
  today: string
): ShelfSuggestion[] {
  const out: ShelfSuggestion[] = []
  const used = new Set<string>()
  const push = (item: ShelfItem, rule: ShelfRule, reason: string) => {
    if (out.length >= MAX_SHELF_SUGGESTIONS || used.has(item.id)) return
    used.add(item.id)
    out.push({ item, rule, reason })
  }
  const since = (i: ShelfItem) => (i.lastTouched ? daysBetween(i.lastTouched, today) : Infinity)

  // S1 Continue: series in progress that are not finished, most recently touched first.
  items
    .filter(
      (i) =>
        i.status === 'active' && unitOf(config, i) && (i.total === null || i.progress < i.total)
    )
    .sort((a, b) => since(a) - since(b))
    .slice(0, MAX_CONTINUE)
    .forEach((i) => {
      const unit = unitOf(config, i) as string
      const of = i.total ? ` of ${i.total}` : ''
      const last = i.lastTouched ? `; last ${config.touchedVerb} ${agoText(since(i))}` : ''
      push(i, 'continue', `${cap(unit)} ${i.progress + 1}${of} is next${last}`)
    })

  // S2 Up next: the oldest items on the want list.
  const wants = items
    .filter((i) => i.status === 'want')
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  wants
    .slice(0, MAX_WANT)
    .forEach((i) =>
      push(i, 'want', `On your ${config.wantListName} list since ${shortDate(i.createdAt)}`)
    )

  // S3 Your genre: a wanted item in a genre averaging 4+ over two or more rated items.
  const byGenre = new Map<string, ShelfItem[]>()
  for (const i of items) {
    const g = i.genre.trim().toLowerCase()
    if (!g || i.rating === null || i.status === 'want') continue
    byGenre.set(g, [...(byGenre.get(g) ?? []), i])
  }
  const genres = [...byGenre.entries()]
    .filter(([, list]) => list.length >= 2)
    .map(([g, list]) => ({
      g,
      avg: list.reduce((s, i) => s + (i.rating ?? 0), 0) / list.length,
      name: list[0].genre.trim(),
    }))
    .filter((x) => x.avg >= 4)
    .sort((a, b) => b.avg - a.avg)
  for (const { g, avg, name } of genres) {
    const pick = wants.find((i) => !used.has(i.id) && i.genre.trim().toLowerCase() === g)
    if (pick) push(pick, 'genre', `You rate ${name} ${Math.round(avg * 10) / 10} on average`)
  }

  // S4 Revisit: rated 4–5 and not touched for two months; longest gap first.
  items
    .filter(
      (i) =>
        (i.status === 'done' || i.status === 'active' || i.status === 'paused') &&
        (i.rating ?? 0) >= 4 &&
        i.lastTouched &&
        since(i) >= REVISIT_DAYS
    )
    .sort((a, b) => since(b) - since(a))
    .forEach((i) =>
      push(
        i,
        'revisit',
        `You rated it ${i.rating}/5; last ${config.touchedVerb} ${agoText(since(i))}`
      )
    )

  return out
}
