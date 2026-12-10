import type { StoredRow } from '@/hooks/useLocalCollection'

// LIFE-MUSIC-001 and LIFE-WATCH-001: a "shelf" is a personal list of things to enjoy, each
// with a status, a rating and (for series) progress. Kept on this device only (DEC-030).

export const SHELF_STATUSES = ['want', 'active', 'done', 'paused', 'dropped'] as const
export type ShelfStatus = (typeof SHELF_STATUSES)[number]

export interface ShelfItem extends StoredRow {
  title: string
  /** One of the shelf's kinds, e.g. album or manhwa. */
  kind: string
  /** Artist, studio or author. */
  creator: string
  genre: string
  status: ShelfStatus
  /** 1–5, or null when not rated. */
  rating: number | null
  /** Episodes watched or chapters read; 0 when the kind has no unit. */
  progress: number
  /** Total episodes or chapters, when known. */
  total: number | null
  /** Local date (YYYY-MM-DD) the owner last listened, watched or read it. */
  lastTouched: string | null
  /** Where to find it: a service, a shelf at home, or a web link. */
  where: string
  notes: string
  tags: string[]
}

export type ShelfInput = Omit<ShelfItem, keyof StoredRow>

export interface ShelfKind {
  id: string
  label: string
  /** Unit of progress ("episode", "chapter"); none for albums, films and the like. */
  unit?: string
}

export interface ShelfConfig {
  /** Storage list name and route segment. */
  name: string
  title: string
  description: string
  kinds: ShelfKind[]
  /** Statuses this shelf uses, in display order, with their labels. */
  statuses: { id: ShelfStatus; label: string }[]
  creatorLabel: string
  genreLabel: string
  wherePlaceholder: string
  /** Past tense for "last ___ 3 days ago": "listened to", "watched or read". */
  touchedVerb: string
  /** Short name of the want list in sentences: "On your ___ list since 3 Nov". */
  wantListName: string
  /** Button that records a listen today, for kinds without a unit. */
  touchLabel: string
  emptyHint: string
  seed: ShelfItem[]
}
