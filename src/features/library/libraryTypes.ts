import type { StoredRow } from '@/hooks/useLocalCollection'

/** One saved link (LIFE-LIB-001). */
export interface LinkItem extends StoredRow {
  title: string
  url: string
  description: string
  collection: string
  tags: string[]
  notes: string
  favourite: boolean
  visited: boolean
}

export type LinkInput = Omit<LinkItem, keyof StoredRow>
